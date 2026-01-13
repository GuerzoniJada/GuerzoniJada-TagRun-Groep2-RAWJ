#include <WiFi.h>
#include <WebSocketsClient.h>
#include <ArduinoJson.h>
#include <LittleFS.h>
#include <WebServer.h>
#include <DNSServer.h>

#include <Adafruit_NeoPixel.h>

#include <SPI.h>
#include <MFRC522.h>

#define SS_PIN 8
#define RST_PIN 0

MFRC522 rfid(SS_PIN, RST_PIN);

WebSocketsClient ws;

String wifi_ssid = "Tagrun ESP";
String wifi_pass = "Tagrun2026";

const char *WS_HOST = "tagrun.local";
const int WS_PORT = 5000;
const char *WS_PATH = "/api/checkpoint/ws";

#define LED_PIN 10
#define LED_COUNT 10
Adafruit_NeoPixel pixels(LED_COUNT, LED_PIN, NEO_GRB + NEO_KHZ800);

bool loadConfig()
{
    if (!LittleFS.exists("/config.json"))
        return false;

    File f = LittleFS.open("/config.json", "r");
    DynamicJsonDocument doc(512);
    deserializeJson(doc, f);
    f.close();

    wifi_ssid = doc["wifi"]["ssid"].as<String>();
    wifi_pass = doc["wifi"]["pass"].as<String>();

    return true;
}

bool saveConfig(const DynamicJsonDocument &doc)
{
    File f = LittleFS.open("/config.json", "w");
    if (!f)
        return false;
    serializeJson(doc, f);
    f.close();
    return true;
}

void saveConfigWifi(String ssid, String pass)
{
    DynamicJsonDocument doc(512);

    loadConfig(doc);

    doc["wifi"]["ssid"] = ssid;
    doc["wifi"]["pass"] = pass;

    saveConfig(doc);
}

void saveConfigTime(unsigned long time)
{
    DynamicJsonDocument doc(512);

    loadConfig(doc);

    doc["time"]["epoch"] = time;
    doc["time"]["savedAtMillis"] = millis();

    saveConfig(doc);
}

String buildPage()
{
    String page = R"rawliteral(
  <html>
  <head>
    <style>
      body { font-family: Arial; background:#f2f2f2; padding:20px; }
      .card { background:white; padding:20px; border-radius:10px; max-width:400px; margin: auto; }
      input, select { width:100%; padding:10px; margin-top:10px; border-radius:5px; border:1px solid #ccc; margin-bottom:5px }
      button { width:100%; padding:10px; background:#396bc5; color:white; border:none; border-radius:10px; margin-top:20px; }
      svg {margin: 20px auto; display:block;}
    </style>
  </head>
  <body>
    <div class='card'>
      <h2>WiFi Configuratie</h2>
      <form action='/save' method='POST'>
        <label>Netwerk</label>
        <select name='ssid'>
  )rawliteral";

    int n = WiFi.scanNetworks();
    for (int i = 0; i < n; i++)
    {
        page += "<option>" + WiFi.SSID(i) + "</option>";
    }

    page += R"rawliteral(
        </select>
        <label>Wachtwoord</label>
        <input type='password' name='pass'>
        <button type='submit'>Opslaan</button>
      </form>
    </div>
  </body>
  </html>
  )rawliteral";

    return page;
}

void startCaptivePortal()
{
    WiFi.mode(WIFI_AP);
    WiFi.softAP("Tagrun-Config", "MCT12345");

    dnsServer.start(53, "*", WiFi.softAPIP());

    server.on("/", HTTP_GET, []()
              { server.send(200, "text/html", buildPage()); });

    server.on("/save", HTTP_POST, []()
              {
        String ssid = server.arg("ssid");
        String pass = server.arg("pass");

        saveConfigWifi(ssid, pass);

        server.send(200, "text/html", "<h2>Configuratie opgeslagen. Apparaat wordt herstart...</h2>");
        delay(2000);
        ESP.restart(); });
    server.onNotFound([]()
                      { server.send(404, "text/plain", "Hier is niks te zien!"); });
    server.begin();
}

void setup()
{
    Serial.begin(115200);
    pixels.begin();
    pixels.clear();
    pixels.show();
    LittleFS.begin(true);

    SPI.begin(9, 5, 6, SS_PIN);
    rfid.PCD_Init();
    if (loadConfig())
    {
        WiFi.begin(wifi_ssid.c_str(), wifi_pass.c_str());
        if (WiFi.waitForConnectResult() == WL_CONNECTED)
        {
            Serial.println("Verbonden met " + wifi_ssid);
            return;
        }

    ws.begin(WS_HOST, WS_PORT, WS_PATH);
    ws.onEvent(onWsEvent);
    ws.setReconnectInterval(5000);
    }

    startCaptivePortal();
}

void onWsEvent(WStype_t type, uint8_t *payload, size_t length)
{
    switch (type)
    {
    case WStype_CONNECTED:

        Serial.println("Websocket verbonden!");
        break;

    case WStype_TEXT:
    {
        Serial.printf("Websocket bericht ontvangen: %s\n", payload);
        StaticJsonDocument<512> doc;
        deserializeJson(doc, payload);

        String msgType = doc["type"].as<String>();
        if (msgType == "confirm")
        {
            sendConfirmToApi("connected");
            return;
        }
        if (msgType == "time")
        {
            unsigned long epoch = doc["epoch"];
            saveConfigTime(epoch);
            Serial.println("Tijd gesynchroniseerd: " + String(epoch));
        }

        if (msgType == "locate")
        {
            led("blink", 300, 5, pixels.Color(209, 90, 42));
            return;
        }
        break;
    }
    case WStype_DISCONNECTED:

        Serial.println("Websocket verbroken!");
        break;
    }
}

bool sendConfirmToApi(const String &confirmCode)
{
    if (Wifi.status() != WL_CONNECTED)
        return;

    String msg = "{\"type\":\"confirm\",\"code\":\"" + confirmCode + "\"}";
    ws.sendTXT(msg);
    Serial.println("Confirm sended to api")
}

bool sendRfidToApi(const String &uid, unsigned long timestamp)
{
    if (Wifi.status() != WL_CONNECTED)
        return;

    String msg = "{\"type\":\"rfid\",\"uid\":\"" + uid + "\",\"timestamp\":" + String(timestamp) + "}";
    ws.sendTXT(msg);
    Serial.println("RFID sended to api")
}

void led(String type = "solid", int duration = 200, int count = 1, uint32_t color = (30, 188, 0))
{
    for (int i = 0; i < count; i++)
    {
        pixels.clear();
        pixels.show();

        if (type == "blink")
        {
            for (int j = 0; j < LED_COUNT; j++)
            {
                pixels.setPixelColor(j, color);
            }
            pixels.show();
            delay(duration);
            pixels.clear();
            pixels.show();
        }
        if (type == "solid")
        {
            for (int j = 0; j < LED_COUNT; j++)
            {
                pixels.setPixelColor(j, color);
            }
            pixels.show();
            delay(duration);
        }
        if (type == "fade")
        {
            for (int brightness = 0; brightness <= 255; brightness += 5)
            {
                for (int j = 0; j < LED_COUNT; j++)
                {
                    uint32_t c = pixels.Color((color >> 16 & 0xFF) * brightness / 255,
                                              (color >> 8 & 0xFF) * brightness / 255,
                                              (color & 0xFF) * brightness / 255);
                    pixels.setPixelColor(j, c);
                }
                pixels.show();
                delay(30);
            }
            for (int brightness = 255; brightness >= 0; brightness -= 5)
            {
                for (int j = 0; j < LED_COUNT; j++)
                {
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

void loop()
{
    ws.loop();

    
}