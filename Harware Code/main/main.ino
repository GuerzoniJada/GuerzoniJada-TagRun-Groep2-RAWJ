#include <WiFi.h>
#include <WebSocketsClient.h>
#include <ArduinoJson.h>
#include <LittleFS.h>

WebSocketsClient ws;

String wifi_ssid = "Tagrun ESP";
String wifi_pass = "Tagrun2026";

const char* WS_HOST = "tagrun.local";
const int WS_PORT = 5000;
const char* WS_PATH = "/api/checkpoint/ws";

bool loadConfig() {
    if (!LittleFS.exists("/config.json")) return false;

    File f = LittleFS.open("/config.json", "r");
    DynamicJsonDocument doc(512);
    deserializeJson(doc, f);
    f.close();
    
    wifi_ssid = doc["wifi"]["ssid"].as<String>();
    wifi_pass = doc["wifi"]["pass"].as<String>();

    return true;
}

bool saveConfig(const DynamicJsonDocument &doc) {
    File f = LittleFS.open("/config.json", "w");
    if (!f) return false;
    serializeJson(doc, f);
    f.close();
    return true;
}

void saveConfigWifi(String ssid, String pass) {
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


void setup()
{
    Serial.begin(115200);
    LittleFS.begin();

    loadConfig();

    WiFi.begin(wifi_ssid.c_str(), wifi_pass.c_str());
    if (WiFi.waitForConnectResult() == WL_CONNECTED)
    {
        Serial.println("Verbonden met " + wifi_ssid);
    }

    ws.begin(WS_HOST, WS_PORT, WS_PATH);
    ws.onEvent(onWsEvent);
    ws.setReconnectInterval(5000);
}

void onWsEvent(WStype_t type, uint8_t * payload, size_t length)
{
    switch(type) {
        case WSType_GetTime:
            Serial.println("Get Time");
            break;
        case WSType_Blink:
            Serial.println("Blink");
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

bool sendRfidToApi(const String &uid)
{
    if (Wifi.status() != WL_CONNECTED)
        return;

    String msg = "{\"type\":\"rfid\",\"uid\":\"" + uid + "\"}";
    ws.sendTXT(msg);
    Serial.println("RFID sended to api")
}

void loop() {
    ws.loop();
}