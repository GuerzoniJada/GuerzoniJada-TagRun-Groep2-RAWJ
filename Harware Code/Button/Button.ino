#include <WiFi.h>
#include <WebSocketsClient.h>
#include <ArduinoJson.h>

#include <Adafruit_NeoPixel.h>

bool sendConfirmToApi(const String &status);
void led(String mode, int delayMs, int count, uint32_t color);

void onWsEvent(WStype_t type, uint8_t *payload, size_t length);

WebSocketsClient ws;

const char *WIFI_SSID = "Howest-IoT";
const char *WIFI_PASS = "LZe5buMyZUcDpLY";
const char *DEVICE_NAME = "tagrun_checkpoint_02";

// const chat *WS_HOST = "172.30.248.104"
const char *WS_HOST = "172.30.252.52";
const int WS_PORT = 8000;
const char *WS_PATH = "/ws";

#define LED_PIN 10
#define LED_COUNT 16
Adafruit_NeoPixel pixels(LED_COUNT, LED_PIN, NEO_GRB + NEO_KHZ800);

#define BUTTON_PIN 32

bool sendButtonToApi(unsigned long timestamp) {
  if (WiFi.status() != WL_CONNECTED) return false;

  String msg = "{\"type\":\"button\",\"timestamp\":\"" + String(timestamp) + "\",\"device\":\"" + String(DEVICE_NAME) + "\",\"ip\":\"" + WiFi.localIP().toString() + "\"}";

  ws.sendTXT(msg);
  Serial.println("Button verzonden");
  return true;
}

void setup() {
  Serial.begin(115200);

  pixels.begin();
  pixels.clear();
  pixels.show();

  WiFi.mode(WIFI_STA);
  WiFi.begin(WIFI_SSID, WIFI_PASS);

  Serial.print("Verbinden met Wifi");
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
    led("blink", 500, 1, pixels.Color(255,0,0));
  }

  Serial.println();
  Serial.println("WiFi verbonden!");
  Serial.println("IP: ");
  Serial.println(WiFi.localIP());

  ws.begin(WS_HOST, WS_PORT, WS_PATH);
  ws.onEvent(onWsEvent);
  ws.setReconnectInterval(5000);

  led("fade", 200, 1, pixels.Color(30, 188, 0));
}

void onWsEvent(WStype_t type, uint8_t *payload, size_t length) {
  switch (type) {
    case WStype_CONNECTED:
      {
        Serial.println("WebSocket verbonden!");

        String msg = "{\"type\":\"confirm\",\"code\":\"connected\",\"device\":\"" + String(DEVICE_NAME) + "\",\"ip\":" + WiFi.localIP().toString() + "\"}";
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
          Serial.println("Tijd ontvangen" + String(epoch));
        }

        if (msgType == "locate") {
          led("blink", 500, 5, pixels.Color(11, 109, 203));
        }
        break;
      }
    case WStype_DISCONNECTED:
      {
        Serial.println("WebSocket verbroken");
        break;
      }
  }
}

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

sendConfirmToApi()

  void loop() {
  if (digitalRead(BUTTON_PIN) == LOW) {
    sendButtonToApi("000")
    
  }
}
