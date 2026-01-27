#include <WiFi.h>
#include <WebSocketsClient.h>
#include <ArduinoJson.h>
#include <time.h>
#include <Adafruit_NeoPixel.h>
#include <SPI.h>
#include <MFRC522.h>
#include <WiFiMulti.h>

#define SS_PIN 8
#define RST_PIN 0
#define SCK 9
#define MISO 5
#define MOSI 6

MFRC522 rfid(SS_PIN, RST_PIN);
WebSocketsClient ws;
WiFiMulti wifiMulti;

// Wifi config
const char *WIFI_1_SSID = "";
const char *WIFI_1_PASS = "";
const char *DEVICE_NAME = "tagrun_checkpoint_04";

const char *WIFI_2_SSID = "";
const char *WIFI_2_PASS = "";

// WebSocket config
const char *WS_HOST_HOWEST = "172.30.248.104";
const char *WS_HOST_THUIS = "tagrun.local";
String WS_HOST;
const int WS_PORT = 8000;
String WS_PATH = String("/ws/") + DEVICE_NAME;

//NTP time
const char *NTP_SERVER = "pool.ntp.org";
const long GMT_OFFSET_SEC = 3600;
const int DAYLIGHT_OFFSET_SEC = 3600;

// LED'S
#define LED_PIN 10
#define LED_COUNT 15
Adafruit_NeoPixel pixels(LED_COUNT, LED_PIN, NEO_GRB + NEO_KHZ800);

// State
bool checkpoint_active = false;
bool correct_check = false;
uint32_t checkpointColor = 0;
unsigned long lastHeartbeat = 0;
const unsigned long HEARTBEAT_INTERVAL = 5000;

enum RfidStatus {
  RFID_NONE,
  RFID_OK,
  RFID_FAIL
};

RfidStatus RfidResult = RFID_NONE;

// Functies
void led(String type = "solid", int duration = 200, int count = 1, uint32_t color = 0) {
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
    if (type == "solid") {
      for (int j = 0; j < LED_COUNT; j++) {
        pixels.setPixelColor(j, color);
      }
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
  }
  pixels.clear();
  pixels.show();
}

unsigned long getTimestamp() {
  time_t now;
  time(&now);
  return (unsigned long)now;
}

bool sendRfidToApi(const String &uid, unsigned long timestamp);
void onWsEvent(WStype_t type, uint8_t *payload, size_t length);

void setup() {
  Serial.begin(115200);

  pixels.begin();
  pixels.clear();
  pixels.show();

  SPI.begin(SCK, MISO, MOSI, SS_PIN);
  rfid.PCD_Init();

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

  // while (WiFi.status() != WL_CONNECTED) {
  //   delay(500);
  //   Serial.print(".");
  //   led("blink", 500, 1, pixels.Color(255, 0, 0));
  // }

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

// WebSocket events
void onWsEvent(WStype_t type, uint8_t *payload, size_t length) {
  switch (type) {
    case WStype_CONNECTED:
      {
        Serial.println("WebSocket verbonden!");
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
        Serial.printf("WS bericht: %s\n", payload);

        DynamicJsonDocument doc(512);
        deserializeJson(doc, payload);

        String msgType = doc["type"] | "";

        if (msgType == "locate") {
          led("blink", 500, 5, pixels.Color(11, 109, 203));
        }

        if (msgType == "checkpoint_on") {
          checkpoint_active = true;
          checkpointColor = pixels.Color(11, 109, 203);
        }

        if (msgType == "checkpoint_off") {
          checkpoint_active = false;
          pixels.clear();
          pixels.show();
        }
        if (msgType == "rfid_ok") {
          RfidResult = RFID_OK;
        }
        if (msgType == "rfid_fail"){
          RfidResult = RFID_FAIL;
        }
        break;
      }

    case WStype_DISCONNECTED:
      Serial.println("WebSocket verbroken");
      break;
  }
}

//RFID verzenden
bool sendRfidToApi(const String &uid, unsigned long timestamp) {
  if (WiFi.status() != WL_CONNECTED) return false;

  String msg =
    "{\"type\":\"rfid\","
    "\"uid\":\""
    + uid + "\","
            "\"timestamp\":"
    + String(timestamp) + ","
                          "\"device\":\""
    + String(DEVICE_NAME) + "\","
                            "\"ip\":\""
    + WiFi.localIP().toString() + "\"}";

  ws.sendTXT(msg);
  Serial.println("RFID verzonden:" + uid);
  return true;
}

void sendRfidConfirmRequest(const String &uid, unsigned long timestamp) {
  DynamicJsonDocument doc(256);
  doc["type"] = "rfid_confirm_request";
  doc["uid"] = uid;
  doc["timestamp"] = timestamp;

  String msg;
  serializeJson(doc, msg);
  ws.sendTXT(msg);

  RfidResult = RFID_NONE;
}

bool waitForRfidResult(unsigned long timeoutMs = 3000) {
  unsigned long start = millis();
  while (millis() - start < timeoutMs) {
    ws.loop();
    if (RfidResult != RFID_NONE) return true;
  }
  return false;
}


void loop() {
  wifiMulti.run();
  ws.loop();

  if (millis() - lastHeartbeat > HEARTBEAT_INTERVAL) {
    ws.sendTXT("{\"type\":\"heartbeat\"}");
    lastHeartbeat = millis();
  }

  if (checkpoint_active) {
    for (int i = 0; i < LED_COUNT; i++) {
      pixels.setPixelColor(i, checkpointColor);
    }
    pixels.show();
  }

  if (rfid.PICC_IsNewCardPresent() && rfid.PICC_ReadCardSerial()) {

    String uid = "";
    for (byte i = 0; i < rfid.uid.size; i++) {
      uid += String(rfid.uid.uidByte[i], HEX);
    }
    uid.toUpperCase();

    Serial.println(uid);

    sendRfidConfirmRequest(uid, getTimestamp());

    if (waitForRfidResult()) {
      if (RfidResult == RFID_OK) {
        led("solid", 1000, 1, pixels.Color(30, 188, 0));
        checkpoint_active = false;

      } else {
        led("solid", 500, 1, pixels.Color(255, 0, 0));
      }
    } else {
      led("blink", 300, 3, pixels.Color(255, 165, 0));
    }

    pixels.clear();
    pixels.show();


    rfid.PICC_HaltA();
    rfid.PCD_StopCrypto1();
  }
}
