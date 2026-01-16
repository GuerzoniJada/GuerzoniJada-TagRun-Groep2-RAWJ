#include <WiFi.h>
#include <WebSocketsClient.h>
#include <ArduinoJson.h>
// #include <LittleFS.h>
// #include <WebServer.h>
// #include <DNSServer.h>

#include <Adafruit_NeoPixel.h>

#include <SPI.h>
#include <MFRC522.h>

#define SS_PIN 8
#define RST_PIN 0

bool sendConfirmToApi(const String &status);
bool sendRfidToApi(const String &uid, unsigned long ts);
void led(String mode, int delayMs, int count, uint32_t color);


void onWsEvent(WStype_t type, uint8_t *payload, size_t length);

MFRC522 rfid(SS_PIN, RST_PIN);

WebSocketsClient ws;

// WebServer server(80);
// DNSServer dnsServer;

// String wifi_ssid = "";
// String wifi_pass = "";
const char* WIFI_SSID = "Howest-IoT";
const char* WIFI_PASS = "";
const char* DEVICE_NAME = "tagrun_checkpoint_02";

// const char *WS_HOST = "172.30.248.104";
const char* WS_HOST = "172.30.252.52";
const int WS_PORT = 8000;
const char *WS_PATH = "/ws";

#define LED_PIN 10
#define LED_COUNT 15
Adafruit_NeoPixel pixels(LED_COUNT, LED_PIN, NEO_GRB + NEO_KHZ800);

// bool loadConfig(DynamicJsonDocument &doc) {
//   if (!LittleFS.exists("/config.json"))
//     return false;

//   File f = LittleFS.open("/config.json", "r");
//   DeserializationError err = deserializeJson(doc, f);
//   f.close();

//   if (err)
//     return false;

//   if (doc["wifi"]["ssid"].is<String>())
//     wifi_ssid = doc["wifi"]["ssid"].as<String>();

//   if (doc["wifi"]["pass"].is<String>())
//     wifi_pass = doc["wifi"]["pass"].as<String>();

//   return true;
// }

bool tryConnectWifi() {
  WiFi.mode(WIFI_STA);
  WiFi.begin(WIFI_SSID, WIFI_PASS);

  unsigned long start = millis();
  while (millis() - start < 6000) {
    if (WiFi.status() == WL_CONNECTED && WiFi.localIP().toString() != "0.0.0.0") {
      return true;
    }
    delay(100);
  }
  return false;
}

// bool loadConfig() {
//   DynamicJsonDocument doc(512);
//   return loadConfig(doc);
// }

// bool saveConfig(const DynamicJsonDocument &doc) {
//   File f = LittleFS.open("/config.json", "w");
//   if (!f)
//     return false;
//   serializeJson(doc, f);
//   f.close();
//   return true;
// }

// void saveConfigWifi(String ssid, String pass, String device_name) {
//   DynamicJsonDocument doc(512);

//   if (!loadConfig(doc)) {
//     doc.clear();
//   }

//   doc["wifi"]["ssid"] = ssid;
//   doc["wifi"]["pass"] = pass;
//   doc["device"]["name"] = device_name;

//   saveConfig(doc);
// }

// void saveConfigTime(unsigned long time) {
//   DynamicJsonDocument doc(512);

//   if (!loadConfig(doc)) {
//     doc.clear();
//   }

//   doc["time"]["epoch"] = time;
//   doc["time"]["savedAtMillis"] = millis();

//   saveConfig(doc);
// }

// String buildPage() {
//   String page = R"rawliteral(
//   <html>
//   <head>
//     <style>
//       body { font-family: Arial; background:#f2f2f2; padding:20px; }
//       .card { background:white; padding:20px; border-radius:10px; max-width:400px; margin: auto; }
//       input, select { width:100%; padding:10px; margin-top:10px; border-radius:5px; border:1px solid #ccc; margin-bottom:5px }
//       button { width:100%; padding:10px; background:#396bc5; color:white; border:none; border-radius:10px; margin-top:20px; }
//       svg {margin: 20px auto; display:block;}
//       button:disabled {background: #999;cursor: not-allowed;}
//     </style>
//   </head>
//   <body>
//     <script>
//         function checkName() {
//           const input = document.querySelector("input[name='device_name']");
//           const button = document.querySelector("button[type='submit']");
//           button.disabled = (input.value === "tagrun_checkpoint_0");
//         }

//         window.onload = checkName;

//         document.addEventListener("input", checkName);
//     </script>

//     <div class='card'>
//       <h2>Configuratie</h2>
//       <form action='/save' method='POST'>
//         <label>Device Name</label>
//         <input type='text' name='device_name' value='tagrun_checkpoint_0'>
//         <label>Netwerk</label>
//         <select name='ssid'>
//   )rawliteral";

//   int n = WiFi.scanNetworks();
//   for (int i = 0; i < n; i++) {
//     page += "<option>" + WiFi.SSID(i) + "</option>";
//   }

//   page += R"rawliteral(
//         </select>
//         <label>Wachtwoord</label>
//         <input type='password' name='pass'>
//         <button type='submit' disabled>Opslaan</button>
//       </form>
//     </div>
//   </body>
//   </html>
//   )rawliteral";

//   return page;
// }

String getLocalIP() {
  return WiFi.localIP().toString();
}

// void startCaptivePortal() {
//   WiFi.mode(WIFI_AP);
//   WiFi.softAP("Tagrun-Config", "MCT12345");

//   WiFi.disconnect(true);
//   WiFi.enableSTA(false);

//   dnsServer.start(53, "*", WiFi.softAPIP());

//   server.on("/", HTTP_GET, []() {
//     server.send(200, "text/html", buildPage());
//   });

//   server.on("/save", HTTP_POST, []() {
//     String ssid = server.arg("ssid");
//     String pass = server.arg("pass");
//     String device_name = server.arg("device_name");

//     saveConfigWifi(ssid, pass, device_name);

//     server.send(200, "text/html", "<h2>Configuratie opgeslagen. Apparaat wordt herstart...</h2>");
//     Serial.println("Connection Saved");
//     delay(1000);
//     ESP.restart();
//   });

//   server.onNotFound([]() {
//     server.sendHeader("Location", String("http://") + WiFi.softAPIP().toString(), true);
//     server.send(302, "text/plain", "");
//   });

//   // server.on("/generate_204", HTTP_GET, []() {
//   //   server.sendHeader("Location", String("http://") + WiFi.softAPIP().toString(), true);
//   //   server.send(302, "text/plain", "");
//   // });

//   // server.on("/hotspot-detect.html", HTTP_GET, []() {
//   //   server.send(200, "text/html", "<html><body><h1>Redirecting...</h1></body></html>");
//   // });

//   // server.on("/connecttest.txt", HTTP_GET, []() {
//   //   server.sendHeader("Location", String("http://") + WiFi.softAPIP().toString(), true);
//   //   server.send(302, "text/plain", "");
//   // });

//   server.begin();
// }

// void setup() {
//   Serial.begin(115200);
//   pixels.begin();
//   pixels.clear();
//   pixels.show();
//   LittleFS.begin(true);

//   SPI.begin(9, 5, 6, SS_PIN);
//   rfid.PCD_Init();

//   if (loadConfig() && tryConnectWifi()) {
//     WiFi.begin(wifi_ssid.c_str(), wifi_pass.c_str());
//     if (WiFi.waitForConnectResult() == WL_CONNECTED) {
//       Serial.println("Verbonden met " + wifi_ssid);
//       ws.begin(WS_HOST, WS_PORT, WS_PATH);
//       ws.onEvent(onWsEvent);
//       ws.setReconnectInterval(5000);
//       return;
//     }
//   }

//   startCaptivePortal();
// }

void setup() {
  Serial.begin(115200);

  pixels.begin();
  pixels.clear();
  pixels.show();

  SPI.begin(9, 5, 6, SS_PIN);
  rfid.PCD_Init();

  WiFi.mode(WIFI_STA);
  WiFi.begin(WIFI_SSID, WIFI_PASS);

  Serial.print("Verbinden met WiFi");
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }

  Serial.println();
  Serial.println("WiFi verbonden!");
  Serial.print("IP: ");
  Serial.println(WiFi.localIP());

  ws.begin(WS_HOST, WS_PORT, WS_PATH);
  ws.onEvent(onWsEvent);
  ws.setReconnectInterval(5000);

  led("fade", 200, 1, pixels.Color(30, 188, 0));
}



// unsigned long getCurrentTime() {
//   DynamicJsonDocument doc(512);
//   if (!loadConfig(doc)){
//     return 0;
//   }
//   unsigned long epoch = doc["time"]["epoch"] | 0;
//   unsigned long savedAt = doc["time"]["savedAtMillis"] | 0;

//   unsigned long elapsed = (millis() - savedAt) / 1000;
//   return epoch + elapsed;
// }

// void onWsEvent(WStype_t type, uint8_t *payload, size_t length) {
//   switch (type) {
//     case WStype_CONNECTED:
//       {

//         Serial.println("Websocket verbonden!");
//         DynamicJsonDocument doc(512);
//         loadConfig(doc);
//         String deviceName = doc["device"]["name"].as<String>();
//         ws.sendTXT("{\"type\":\"confirm\",\"code\":\"connected\",\"command\":\"sync_time\",\"device\":\"" + deviceName + "\",\"ip\":\"" + getLocalIP() + "\"}");
//         break;
//       }

//     case WStype_TEXT:
//       {
//         Serial.printf("Websocket bericht ontvangen: %s\n", payload);
//         DynamicJsonDocument doc(512);
//         deserializeJson(doc, payload);

//         String msgType = doc["type"].as<String>();
//         if (msgType == "confirm") {
//           sendConfirmToApi("connected");
//           return;
//         }
//         if (msgType == "time") {
//           unsigned long epoch = doc["epoch"];
//           saveConfigTime(epoch);
//           Serial.println("Tijd gesynchroniseerd: " + String(epoch));
//         }

//         if (msgType == "locate") {
//           led("blink", 300, 5, pixels.Color(209, 90, 42));
//           return;
//         }
//         break;
//       }
//     case WStype_DISCONNECTED:
//       {
//         Serial.println("Websocket verbroken!");
//         break;
//       }
//   }
// }


void onWsEvent(WStype_t type, uint8_t *payload, size_t length) {
  switch (type) {

    case WStype_CONNECTED: {
      Serial.println("WebSocket verbonden!");

      String msg =
        "{\"type\":\"confirm\",\"code\":\"connected\","
        "\"device\":\"" + String(DEVICE_NAME) + "\","
        "\"ip\":\"" + WiFi.localIP().toString() + "\"}";

      ws.sendTXT(msg);
      break;
    }

    case WStype_TEXT: {
      Serial.printf("WS bericht: %s\n", payload);

      DynamicJsonDocument doc(512);
      deserializeJson(doc, payload);

      String msgType = doc["type"] | "";

      if (msgType == "time") {
        unsigned long epoch = doc["epoch"];
        Serial.println("Tijd ontvangen: " + String(epoch));
      }

      if (msgType == "locate") {
        led("blink", 300, 5, pixels.Color(209, 90, 42));
      }
      break;
    }

    case WStype_DISCONNECTED:
      Serial.println("WebSocket verbroken");
      break;
  }
}


// bool sendConfirmToApi(const String &payload) {
//   if (WiFi.status() != WL_CONNECTED)
//     return false;
//   DynamicJsonDocument doc(512);
//   deserializeJson(doc, payload);

//   loadConfig(doc);
//   String deviceName = doc["device"]["name"].as<String>();
//   String msg =
//     "{\"type\":\"confirm\",\"code\":\"Connected\",\"device\":\"" + deviceName + "\",\"ip\":\"" + getLocalIP() + "\"}";
//   ws.sendTXT(msg);
//   Serial.println("Confirm sended to api");
//   return true;
// }

// bool sendRfidToApi(const String &payload, const String uid, unsigned long timestamp) {
//   if (WiFi.status() != WL_CONNECTED)
//     return false;
//   DynamicJsonDocument doc(512);
//   deserializeJson(doc, payload);

//   loadConfig(doc);
//   String deviceName = doc["device"]["name"].as<String>();
//   String msg = "{\"type\":\"rfid\",\"uid\":\"" + uid + "\",\"timestamp\":" + String(timestamp) + ",\"device\":\"" + deviceName + "\",\"ip\":\"" + getLocalIP() + "\"}";
//   ws.sendTXT(msg);
//   Serial.println("RFID sended to api");
//   return true;
// }

bool sendRfidToApi(const String &uid, unsigned long timestamp) {
  if (WiFi.status() != WL_CONNECTED) return false;

  String msg =
    "{\"type\":\"rfid\","
    "\"uid\":\"" + uid + "\","
    "\"timestamp\":" + String(timestamp) + ","
    "\"device\":\"" + String(DEVICE_NAME) + "\","
    "\"ip\":\"" + WiFi.localIP().toString() + "\"}";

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

// void loop() {


//   wifi_mode_t mode = WiFi.getMode();
//   if (mode == WIFI_AP || mode == WIFI_AP_STA) {
//     ws.disconnect();
//     dnsServer.processNextRequest();
//     server.handleClient();
//     return;
//   }

//   ws.loop();

//   if (rfid.PICC_IsNewCardPresent() && rfid.PICC_ReadCardSerial()) {
//     String uid = "";
//     for (byte i = 0; i < rfid.uid.size; i++) {
//       uid += String(rfid.uid.uidByte[i], HEX);
//     }
//     uid.toUpperCase();

//     unsigned long timestamp = getCurrentTime();

//     Serial.println("RFID gelezen: " + uid);

//     String payload = "{}";

//     sendRfidToApi(payload, uid, timestamp);

//     led("blink", 200, 3, pixels.Color(30, 188, 0));

//     rfid.PICC_HaltA();
//     rfid.PCD_StopCrypto1();
//   }
// }

void loop() {
  ws.loop();

  if (rfid.PICC_IsNewCardPresent() && rfid.PICC_ReadCardSerial()) {
    String uid = "";
    for (byte i = 0; i < rfid.uid.size; i++) {
      uid += String(rfid.uid.uidByte[i], HEX);
    }
    uid.toUpperCase();

    unsigned long timestamp = millis() / 1000;

    Serial.println("RFID gelezen: " + uid);

    sendRfidToApi(uid, timestamp);
    led("blink", 200, 3, pixels.Color(30, 188, 0));

    rfid.PICC_HaltA();
    rfid.PCD_StopCrypto1();
  }
}
