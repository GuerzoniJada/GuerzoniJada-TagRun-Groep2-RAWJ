#include <WiFi.h>
#include <WebSocketsClient.h>
#include <ArduinoJson.h>
#include <time.h>
// #include <LittleFS.h>
// #include <WebServer.h>
// #include <DNSServer.h>

#include <Adafruit_NeoPixel.h>

#include <SPI.h>
#include <MFRC522.h>

#define SS_PIN 4
#define RST_PIN 20

bool sendConfirmToApi(const String &status);
bool sendRfidToApi(const String &uid, unsigned long ts);
void led(String mode, int delayMs, int count, uint32_t color);


void onWsEvent(WStype_t type, uint8_t *payload, size_t length);

MFRC522 rfid(SS_PIN, RST_PIN);

WebSocketsClient ws;

unsigned long getTimestamp() {
  time_t now;
  time(&now);
  return (unsigned long)now;
}

// WebServer server(80);
// DNSServer dnsServer;

// String wifi_ssid = "";
// String wifi_pass = "";
const char *WIFI_SSID = "Howest-IoT";
const char *WIFI_PASS = "LZe5buMyZUcDpLY";
const char *DEVICE_NAME = "tagrun_checkpoint_05";

const char *WS_HOST = "172.30.248.104";
// const char *WS_HOST = "172.30.252.52";
const int WS_PORT = 8000;
const char *WS_PATH = "/ws";

const char *NTP_SERVER = "pool.ntp.org";
const long GMT_OFFSET_SEC = 3600;
const int DAYLIGHT_OFFSET_SEC = 3600;

bool checkpoint_active = false;
uint32_t checkpointColor = 0;

#define LED_PIN 2
#define LED_COUNT 15
Adafruit_NeoPixel pixels(LED_COUNT, LED_PIN, NEO_GRB + NEO_KHZ800);

void setup() {
  Serial.begin(115200);

  pixels.begin();
  pixels.clear();
  pixels.show();

  SPI.begin(8, 9, 10, SS_PIN);
  rfid.PCD_Init();

  WiFi.mode(WIFI_STA);
  WiFi.begin(WIFI_SSID, WIFI_PASS);

  Serial.print("Verbinden met WiFi");
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
    led("blink", 500, 1, pixels.Color(255, 0, 0));
  }

  Serial.println();
  Serial.println("WiFi verbonden!");
  Serial.print("IP: ");
  Serial.println(WiFi.localIP());

  ws.begin(WS_HOST, WS_PORT, WS_PATH);
  ws.onEvent(onWsEvent);
  ws.setReconnectInterval(5000);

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


void onWsEvent(WStype_t type, uint8_t *payload, size_t length) {
  switch (type) {

    case WStype_CONNECTED:
      {
        Serial.println("WebSocket verbonden!");

        String msg =
          "{\"type\":\"confirm\",\"code\":\"connected\","
          "\"device\":\""
          + String(DEVICE_NAME) + "\","
                                  "\"ip\":\""
          + WiFi.localIP().toString() + "\"}";

        ws.sendTXT(msg);
        break;
      }

    case WStype_TEXT:
      {
        Serial.printf("WS bericht: %s\n", payload);

        DynamicJsonDocument doc(512);
        deserializeJson(doc, payload);

        String msgType = doc["type"] | "";

        if (msgType == "time") {
          unsigned long epoch = doc["epoch"];
          Serial.println("Tijd ontvangen: " + String(epoch));
        }

        if (msgType == "confirm") {
          // sendConfirmToApi();
          return;
        }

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
        break;
      }

    case WStype_DISCONNECTED:
      Serial.println("WebSocket verbroken");
      break;
  }
}

// bool sendConfirmToApi(const String msg) {
//   String msg =
//           "{\"type\":\"confirm\",\"code\":\"connected\","
//           "\"device\":\""
//           + String(DEVICE_NAME) + "\","
//                                   "\"ip\":\""
//           + WiFi.localIP().toString() + "\"}";

//         ws.sendTXT(msg);
//         break;
// }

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
  Serial.println("RFID verzonden");
  return true;
}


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


void loop() {
  ws.loop();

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

    unsigned long timestamp = getTimestamp();

    Serial.println("RFID gelezen: " + uid);

    sendRfidToApi(uid, timestamp);

    checkpoint_active = false;
    pixels.clear();
    pixels.show();

    led("solid", 2000, 1, pixels.Color(30, 188, 0));

    rfid.PICC_HaltA();
    rfid.PCD_StopCrypto1();
  }
}
