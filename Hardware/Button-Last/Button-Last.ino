#include <WiFi.h>
#include <WebSocketsClient.h>
#include <ArduinoJson.h>
#include <time.h>
#include <Adafruit_NeoPixel.h>
#include <WiFiMulti.h>

// Wifi config
WiFiMulti wifiMulti;

const char *WIFI_1_SSID = "";
const char *WIFI_1_PASS = "";
const char *DEVICE_NAME = "tagrun_button";

const char *WIFI_2_SSID = "";
const char *WIFI_2_PASS = "";

// WebSocket config
WebSocketsClient ws;
String WS_HOST;
const char *WS_HOST_HOWEST = "172.30.248.104";
const char *WS_HOST_THUIS = "tagrun.local";
const int WS_PORT = 8000;
String WS_PATH = String("/ws/") + DEVICE_NAME;

//NTP time
const char *NTP_SERVER = "pool.ntp.org";
const long GMT_OFFSET_SEC = 3600;
const int DAYLIGHT_OFFSET_SEC = 3600;

// LED'S
#define LED_PIN 16
#define LED_COUNT 15
Adafruit_NeoPixel pixels(LED_COUNT, LED_PIN, NEO_GRB + NEO_KHZ800);
unsigned long lastTimeAnim = 0;
int timeLedIndex = 0;
unsigned long lastFadeUpdate = 0;
int fadeBrightness = 0;
int fadeDirection = 5;

// Button
#define BUTTON_PIN 5
bool lastButtonState = HIGH;
bool lastButtonStableState = HIGH;
unsigned long lastDebounceTime = 0;
unsigned long debounceDelay = 50;

bool runNotFinishedActive = false;
unsigned long runNotFinishedStart = 0;
int runNotFinishedBlinks = 0;

//Heartbeat
unsigned long lastHeartbeat = 0;
const unsigned long heartbeatInterval = 5000;

//Games
enum GameState {
  IDLE,
  LOADED,
  RUNNING
};

GameState gameState = IDLE;

void led(String type, int duration = 200, int count = 1, uint32_t color = 0) {
  if (color == 0) {
    color = pixels.Color(30, 188, 0);
  }


  for (int i = 0; i < count; i++) {
    pixels.clear();
    pixels.show();

    if (type == "blink") {
      for (int j = 0; j < LED_COUNT; j++) {
        pixels.setPixelColor(j, color);
      }
      pixels.show();
      delay(duration);
      pixels.clear();
      pixels.show();
      delay(duration);
    }

    if (type == "fade") {
      for (int brightness = 0; brightness <= 255; brightness += 5) {
        for (int j = 0; j < LED_COUNT; j++) {
          uint32_t c = pixels.Color((color >> 16 & 0xFF) * brightness / 255,
                                    (color >> 8 & 0xFF) * brightness / 255,
                                    (color & 0xFF) * brightness / 255);
          pixels.setPixelColor(j, c);
        }
        pixels.show();
        delay(30);
      }
      for (int brightness = 255; brightness >= 0; brightness -= 5) {
        for (int j = 0; j < LED_COUNT; j++) {
          uint32_t c = pixels.Color((color >> 16 & 0xFF) * brightness / 255,
                                    (color >> 8 & 0xFF) * brightness / 255,
                                    (color & 0xFF) * brightness / 255);
          pixels.setPixelColor(j, c);
        }
        pixels.show();
        delay(30);
      }
    }

    if (type == "time") {
      for (int j = 0; j < LED_COUNT; j++) {
        pixels.setPixelColor(j, color);
        pixels.show();
        delay(duration);
        pixels.clear();
        pixels.show();
      }
    }
  }
}

void timeAnimation(uint32_t color, int interval = 150) {
  if (millis() - lastTimeAnim >= interval) {
    lastTimeAnim = millis();

    pixels.clear();
    pixels.setPixelColor(timeLedIndex, pixels.Color(11, 109, 203));
    pixels.show();

    timeLedIndex++;
    if(timeLedIndex >= LED_COUNT) {
      timeLedIndex = 0;
    }
  }
}

void loadedFade(uint32_t color)  {
  if (millis() - lastFadeUpdate > 30) {
    lastFadeUpdate = millis();

    fadeBrightness += fadeDirection;
    if (fadeBrightness <= 0 || fadeBrightness >= 255) {
      fadeDirection = -fadeDirection;
    }

    for (int i = 0; i < LED_COUNT; i++) {
      pixels.setPixelColor(
        i,
        pixels.Color(
          (color >> 16 & 0xFF) * fadeBrightness / 255,
          (color >> 8 & 0XFF) * fadeBrightness / 255,
          (color & 0xFF) * fadeBrightness / 255
        )
      );
    }
    pixels.show();
  }
}

void runNotFinishedAnimation() {
  static bool ledOn = false;
  static unsigned long lastToggle = 0;

  if (millis() - lastToggle > 150) {
    lastToggle = millis();
    ledOn = !ledOn;

    pixels.clear();
    if (ledOn) {
      for (int i = 0; i < LED_COUNT; i++) {
        pixels.setPixelColor(i, pixels.Color(255, 0, 0));
      }
    } else {
      runNotFinishedBlinks++;
    }
    pixels.show();
  }

  if (runNotFinishedBlinks >= 5) {
    runNotFinishedActive = false;
  }
}


void sendHeartbeat() {
  StaticJsonDocument<128> doc;
  doc["type"] = "heartbeat";
  String msg;
  serializeJson(doc, msg);
  ws.sendTXT(msg);
}

void sendButtonPress() {
  StaticJsonDocument<128> doc;
  doc["type"] = "button_press";
  doc["device"] = DEVICE_NAME;
  String msg;
  serializeJson(doc, msg);
  Serial.print(msg);
  ws.sendTXT(msg);
}

// WebSocket Events
void onWsEvent(WStype_t type, uint8_t *payload, size_t length) {
  switch (type) {
    case WStype_DISCONNECTED:
      {
        Serial.println("WebSocket disconnected");
        break;
      }
    case WStype_CONNECTED:
      {
        Serial.println("WebSocket connected");
        DynamicJsonDocument doc(256);
        doc["type"] = "hello";
        doc["device"] = DEVICE_NAME;
        doc["ip"] = WiFi.localIP().toString();

        String msg;
        serializeJson(doc, msg);
        ws.sendTXT(msg);
        break;
      }
    case WStype_TEXT:
      {
        StaticJsonDocument<256> doc;
        DeserializationError err = deserializeJson(doc, payload, length);
        if (err) return;
        const char *msgType = doc["type"];
        if (strcmp(msgType, "locate") == 0) {
          led("blink", 500, 5, pixels.Color(11, 109, 203));
        }
        if (strcmp(msgType, "game_loaded") == 0) {
          gameState = LOADED;
          Serial.println("Game Loaded");
        }
        if (strcmp(msgType, "game_start") == 0) {
          gameState = RUNNING;
          pixels.clear();
        }
        if (strcmp(msgType, "game_stop") == 0) {
          gameState = IDLE;
          pixels.clear();
          pixels.show();
        }
        if (strcmp(msgType, "run_not_finished") == 0){
          runNotFinishedActive = true;
          runNotFinishedStart = millis();
          runNotFinishedBlinks = 0;
        }
      }
      break;
    default:
      {
        break;
      }
  }
}

void setup() {
  Serial.begin(115200);
  pinMode(BUTTON_PIN, INPUT_PULLUP);

  pixels.begin();
  pixels.clear();
  pixels.show();

  // Verbinden met WiFi
  WiFi.mode(WIFI_STA);
  // WiFi.begin(WIFI_SSID, WIFI_PASS);
  wifiMulti.addAP(WIFI_1_SSID, WIFI_1_PASS);
  wifiMulti.addAP(WIFI_2_SSID, WIFI_2_PASS);
  Serial.print("Verbinden met WiFi");

  unsigned long startAttempt = millis();

  while (wifiMulti.run() != WL_CONNECTED) {
    delay(100);
    Serial.print(".");

    if (millis() - startAttempt > 15000) {
      Serial.println("\nWifi timeout!");
      break;
    }
  }

  Serial.println();
  Serial.println("WiFi verbonden!");
  Serial.print("IP: ");
  Serial.println(WiFi.localIP());
  String ssid = WiFi.SSID();

  // WebSocket setup
  if (ssid == "Howest-IoT") {
    WS_HOST = WS_HOST_HOWEST;
  } else if (ssid == "telenet-0FA11") {
    WS_HOST = WS_HOST_THUIS;
  } else {
    Serial.println("onebekend netwerk");
    WS_HOST = WS_HOST_HOWEST;
  }

  ws.begin(WS_HOST.c_str(), WS_PORT, WS_PATH);
  ws.onEvent(onWsEvent);
  ws.setReconnectInterval(5000);

  // NTP tijd
  configTime(GMT_OFFSET_SEC, DAYLIGHT_OFFSET_SEC, NTP_SERVER);

  Serial.println("Tijd synchroniseren");
  struct tm timeinfo;

  while (!getLocalTime(&timeinfo)) {
    Serial.print(".");
    delay(500);
    led("blink", 500, 1, pixels.Color(255, 165, 0));
  }
  Serial.println();
  Serial.println("Tijd gesynchroniseeerd!");

  led("fade", 200, 1, pixels.Color(30, 188, 0));
}

void loop() {
  ws.loop();

  //debounce
  bool reading = digitalRead(BUTTON_PIN);

  if (reading != lastButtonState) {
    lastDebounceTime = millis();
  }

  if (runNotFinishedActive) {
    runNotFinishedAnimation();
  }

  if ((millis() - lastDebounceTime) > debounceDelay) {
    if (reading == LOW && lastButtonStableState == HIGH) {
      sendButtonPress();
      Serial.println("BUTTON");
    }
    lastButtonStableState = reading;
  }
  lastButtonState = reading;

  if (millis() - lastHeartbeat > heartbeatInterval) {
    sendHeartbeat();
    lastHeartbeat = millis();
  }

  if (gameState == LOADED) {
    loadedFade(pixels.Color(11,109,203));
  }

  if (gameState == RUNNING) {
    timeAnimation(pixels.Color(30, 188, 120));
  }
}
