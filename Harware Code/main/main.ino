#include <WiFi.h>
#include <WebSocketsClient.h>

WebSocketsClient ws;

String wifi_ssid = "Tagrun ESP";
String wifi_pass = "Tagrun2026";

const char* WS_HOST = "tagrun.local";
const int WS_PORT = 5000;
const char* WS_PATH = "/api/checkpoint/ws";


void setup()
{
    Serial.begin(115200);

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

loop() {}