#include <WiFi.h>

const PI_BASE_URL = "http://tagrun.local:5000/api/";

String wifi_ssid = "Tagrun ESP";
String wifi_pass = "Tagrun2026";

void setup()
{
    Serial.begin(115200);

    WiFi.begin(wifi_ssid.c_str(), wifi_pass.c_str());
    if (WiFi.waitForConnectResult() == WL_CONNECTED)
    {
        Serial.println("Verbonden met " + wifi_ssid);
    }
}

bool sendConfirmToApi(const String &confirmCode)
{
    if (Wifi.status() != WL_CONNECTED)
        return;

    HTTPClient http;
    String url = String(PI_BASE_URL) + "/sendCheckpoint/confirm?code=" + confirmCode;

    Serial.println("Confirm sended to api")
        http.begin(url);
    http.GET();
    http.end();
}

bool sendRfidToApi(const String &uid)
{
    if (Wifi.status() != WL_CONNECTED)
        return;

    HTTPClient http;
    String url = String(PI_BASE_URL) + "/sendCheckpoint/rfid?uid=" + uid;

    Serial.println("Data sended to api")
        http.begin(url);
    http.GET();
    http.end();
}

loop() {}