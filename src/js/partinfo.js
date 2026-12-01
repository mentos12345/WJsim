/* WJSIM — "วิธีใช้" for every part: what it is, what each pin does and where it goes, specs, tips and sample code.
 * Shown from the ⓘ button in the part panel. Pins not described here fall back to the common names below. */
(function () {
  'use strict';
  // common pin names
  const PIN = {
    VCC: 'ไฟเลี้ยง (+) → 3.3V หรือ 5V ตามสเปค', VIN: 'ไฟเลี้ยง (+) → 3.3V หรือ 5V ตามสเปค', VDD: 'ไฟเลี้ยง (+) → 5V', '5V': 'ไฟเลี้ยง 5V', '3.3V': 'ไฟเลี้ยง 3.3V', '3V3': 'ไฟเลี้ยง 3.3V',
    '+': 'ไฟเลี้ยง (+) → 3.3V หรือ 5V', '-': 'กราวด์ (−) → GND', GND: 'กราวด์ → GND ของบอร์ด', VSS: 'กราวด์ → GND',
    SIG: 'สัญญาณ → ขา GPIO ของบอร์ด', OUT: 'สัญญาณออก → ขา GPIO ของบอร์ด', S: 'สัญญาณ → ขา GPIO ของบอร์ด',
    AO: 'สัญญาณอนาล็อก → ขาที่อ่าน analog ได้ (ESP32: D32–D35, VP, VN · Uno: A0–A5)', AOUT: 'สัญญาณอนาล็อก → ขาที่อ่าน analog ได้ (ESP32: D32–D35, VP, VN · Uno: A0–A5)',
    DO: 'สัญญาณดิจิทัล (เกินค่าที่ตั้งด้วยวอลุ่มบนโมดูล = เปลี่ยนสถานะ) → ขา GPIO', DOUT: 'สัญญาณดิจิทัล (เกินค่าที่ตั้ง = เปลี่ยนสถานะ) → ขา GPIO',
    SDA: 'I2C ข้อมูล → ESP32 D21 · Uno A4', SCL: 'I2C สัญญาณนาฬิกา → ESP32 D22 · Uno A5', DATA: 'ข้อมูล → ขา GPIO ของบอร์ด',
    MOSI: 'SPI ข้อมูลออกจากบอร์ด → ESP32 D23 · Uno 11', MISO: 'SPI ข้อมูลเข้าบอร์ด → ESP32 D19 · Uno 12', SCK: 'SPI สัญญาณนาฬิกา → ESP32 D18 · Uno 13', CS: 'SPI เลือกชิป → ขา GPIO ใดก็ได้ (ESP32 D5 · Uno 10)',
    TX: 'ส่งข้อมูล UART → ต่อเข้าขา RX ของบอร์ด', RX: 'รับข้อมูล UART → ต่อเข้าขา TX ของบอร์ด', INT: 'ขาอินเตอร์รัปต์ (ไม่ต่อก็ได้)', NC: 'ไม่ได้ใช้ (ไม่ต้องต่อ)', RST: 'รีเซ็ต → ขา GPIO หรือ 3.3V'
  };
  const ADC_NOTE = 'ESP32 ใช้ขา ADC1 (D32, D33, D34, D35, VP, VN) ได้ค่า 0–4095 · Uno ใช้ A0–A5 ได้ค่า 0–1023';
  const I = {};

  /* ---------- boards ---------- */
  I['esp32-devkit-v1'] = {
    what: 'บอร์ดไมโครคอนโทรลเลอร์ ESP32 มี WiFi และ Bluetooth ในตัว นิยมที่สุดสำหรับงาน IoT ทำงานที่ไฟ 3.3V',
    specs: ['ชิป ESP32 ดูอัลคอร์ 240 MHz · RAM 520 KB · Flash 4 MB', 'ไฟเลี้ยงจาก USB 5V หรือขา VIN 5V · ขา GPIO ทำงานที่ 3.3V (ห้ามป้อน 5V เข้าขา)', 'ADC 12 บิต (0–4095) · PWM ได้เกือบทุกขา · DAC 2 ช่อง (D25, D26)', 'WiFi 2.4 GHz · Bluetooth 4.2/BLE · ESP-NOW'],
    tips: ['ขา D34, D35, VP, VN เป็นขาอินพุตอย่างเดียว ใช้เป็น output ไม่ได้', 'ตอนเปิด WiFi อ่าน analog ได้เฉพาะขา ADC1 (D32–D35, VP, VN)', 'I2C: SDA = D21, SCL = D22 · SPI: MOSI D23, MISO D19, SCK D18, SS D5', 'LED บนบอร์ดอยู่ที่ D2', 'อุปกรณ์ 5V (Servo, HC-SR04, Relay) ใช้ไฟจากขา VIN'],
    code: 'void setup() {\n  Serial.begin(115200);\n  pinMode(2, OUTPUT);\n}\nvoid loop() {\n  digitalWrite(2, !digitalRead(2)); // ไฟบนบอร์ดกะพริบ\n  delay(500);\n}'
  };
  const unoBase = {
    specs: ['ชิป ATmega328P 16 MHz · Flash 32 KB · RAM 2 KB', 'ไฟเลี้ยง 5V จาก USB หรือ 7–12V ที่แจ็ค/VIN · ขาทำงานที่ 5V', 'ดิจิทัล 14 ขา (PWM ที่ 3, 5, 6, 9, 10, 11) · อนาล็อก 6 ขา A0–A5 (0–1023)', 'ไม่มี WiFi'],
    tips: ['I2C: SDA = A4, SCL = A5 · SPI: 11 (MOSI), 12 (MISO), 13 (SCK)', 'ขา 0 และ 1 ใช้คุยกับ Serial Monitor อย่าต่ออุปกรณ์อื่นถ้าใช้ Serial', 'LED บนบอร์ดอยู่ที่ขา 13 (LED_BUILTIN)', 'จ่ายกระแสแต่ละขาไม่เกิน 20 mA ต่อมอเตอร์ตรง ๆ ไม่ได้ ต้องผ่านไดรเวอร์'],
    code: 'void setup() {\n  Serial.begin(9600);\n  pinMode(LED_BUILTIN, OUTPUT);\n}\nvoid loop() {\n  digitalWrite(LED_BUILTIN, HIGH); delay(500);\n  digitalWrite(LED_BUILTIN, LOW);  delay(500);\n}'
  };
  I['arduino-uno'] = Object.assign({ what: 'บอร์ด Arduino ยอดนิยมสำหรับเริ่มต้น ทนทาน ใช้ไฟ 5V ไลบรารีเยอะที่สุด แต่ไม่มี WiFi' }, unoBase);
  I['arduino-nano'] = Object.assign({}, unoBase, { what: 'Arduino ขนาดเล็กชิปเดียวกับ Uno (ATmega328P) เสียบเบรดบอร์ดได้ มีขาอนาล็อกเพิ่ม A6, A7 (อ่านได้อย่างเดียว)' });
  I['arduino-mega'] = Object.assign({}, unoBase, { what: 'Arduino ขาเยอะ ชิป ATmega2560 เหมาะกับงานที่ต่ออุปกรณ์หลายตัว', specs: ['ชิป ATmega2560 16 MHz · Flash 256 KB · RAM 8 KB', 'ดิจิทัล 54 ขา (PWM 15 ขา) · อนาล็อก 16 ขา A0–A15', 'Serial 4 ชุด (Serial, Serial1–3) · ไฟ 5V'], tips: ['I2C: SDA = 20, SCL = 21 · SPI: 51 (MOSI), 50 (MISO), 52 (SCK)', 'LED บนบอร์ดอยู่ที่ขา 13'] });
  I['nano-rp2040-connect'] = { what: 'Arduino Nano ชิป Raspberry Pi RP2040 มี WiFi/Bluetooth (โมดูล u-blox NINA) ทำงานที่ 3.3V', specs: ['RP2040 ดูอัลคอร์ 133 MHz · RAM 264 KB · Flash 16 MB', 'WiFi/BLE ผ่าน WiFiNINA · IMU และไมโครโฟนในตัว', 'ขาทำงานที่ 3.3V'], tips: ['ใช้ #include <WiFiNINA.h> สำหรับ WiFi', 'LED บนบอร์ดอยู่ที่ D13'] };
  const r4 = { specs: ['ชิป Renesas RA4M1 (ARM Cortex-M4) 48 MHz · Flash 256 KB · RAM 32 KB', 'ขาทำงานที่ 5V วางขาตรงกับ UNO R3 (ใช้ shield เดิมได้)', 'ADC สูงสุด 14 บิต (analogReadResolution(14) → 0–16383) · DAC 12 บิตที่ A0', 'USB-C · ไฟเลี้ยง 6–24V ที่แจ็ค/VIN'],
    tips: ['I2C: SDA = A4, SCL = A5 · SPI: 11, 12, 13', 'LED บนบอร์ดอยู่ที่ขา 13'] };
  I['iotf-uno-r4-wifi'] = { what: 'Arduino UNO รุ่นใหม่ ชิป ARM มี WiFi/Bluetooth (ESP32-S3) และจอ LED Matrix 12×8 บนบอร์ด', specs: r4.specs.concat(['WiFi/BLE ผ่านโมดูล ESP32-S3 (ไลบรารี WiFiS3)', 'LED Matrix 12×8 สีแดง (ไลบรารี Arduino_LED_Matrix)']), tips: r4.tips.concat(['WiFi ใช้ #include <WiFiS3.h> คำสั่งเหมือน WiFi ของ ESP32', 'บล็อก LED Matrix อยู่ในหมวดเอาต์พุต']),
    code: '#include "Arduino_LED_Matrix.h"\nArduinoLEDMatrix matrix;\nconst uint32_t heart[] = { 0x3184a444, 0x42081100, 0xa0040000 };\nvoid setup() {\n  matrix.begin();\n  matrix.loadFrame(heart); // รูปหัวใจบนจอ 12×8\n}\nvoid loop() {}' };
  I['iotf-uno-r4-minima'] = { what: 'Arduino UNO R4 รุ่นพื้นฐาน ชิป ARM เร็วกว่า R3 มาก ไม่มี WiFi', specs: r4.specs, tips: r4.tips, code: unoBase.code };
  // ESP32 family (pins are numbered by GPIO: "4" on the board = GPIO4)
  const blinkOn = (pin, baud = 115200) => `void setup() {\n  Serial.begin(${baud});\n  pinMode(${pin}, OUTPUT);\n}\nvoid loop() {\n  digitalWrite(${pin}, !digitalRead(${pin})); // ไฟกะพริบ\n  delay(500);\n}`;
  const espTips = (i2c, spi, extra) => [`ตัวเลขบนบอร์ดคือหมายเลข GPIO เขียนในโค้ดตรง ๆ เช่น pinMode(4, OUTPUT)`, `I2C: ${i2c}`, `SPI: ${spi}`, 'ขาทำงานที่ 3.3V ห้ามป้อน 5V เข้าขา GPIO'].concat(extra || []);
  const espWifi = (tips) => tips.concat(['WiFi ใช้ #include <WiFi.h> เหมือน ESP32 ปกติ']);
  I['iotf-esp32-s3'] = { what: 'ESP32-S3 DevKitC-1 บอร์ด ESP32 รุ่นใหม่ ดูอัลคอร์ มี USB ในตัว รองรับงาน AI เล็ก ๆ มี WiFi + BLE 5',
    specs: ['ESP32-S3 ดูอัลคอร์ Xtensa LX7 240 MHz · RAM 512 KB (+PSRAM บางรุ่น)', 'GPIO 0–21, 35–48 · ADC 12 บิต (0–4095) ที่ GPIO1–GPIO10 (ADC1)', 'WiFi 2.4 GHz · Bluetooth 5 (LE) · ESP-NOW', 'USB-C 2 ช่อง (USB-UART และ USB-OTG)'],
    tips: espWifi(espTips('SDA = 8, SCL = 9', 'MOSI 11, MISO 13, SCK 12, SS 10', ['LED RGB บนบอร์ดอยู่ที่ GPIO48 (ในจำลองแสดงเป็นไฟดวงเดียว)', 'อ่าน analog ใช้ GPIO1–GPIO10 (ADC1) ตอนเปิด WiFi'])), code: blinkOn(48) };
  I['iotf-esp32-s2'] = { what: 'ESP32-S2 DevKitM-1 ซิงเกิลคอร์ มี USB OTG ในตัว มี WiFi แต่ไม่มี Bluetooth',
    specs: ['ESP32-S2 Xtensa LX7 240 MHz · RAM 320 KB', 'ADC 13 บิตที่ GPIO1–GPIO10 · DAC 2 ช่อง (GPIO17, GPIO18)', 'WiFi 2.4 GHz · ไม่มี Bluetooth'],
    tips: espWifi(espTips('SDA = 8, SCL = 9', 'MOSI 35, MISO 37, SCK 36, SS 34', ['LED บนบอร์ดอยู่ที่ GPIO18', 'GPIO46 เป็นขาอินพุตอย่างเดียว'])), code: blinkOn(18) };
  I['iotf-franzininho-wifi'] = { what: 'Franzininho WiFi บอร์ดการศึกษาจากบราซิล ใช้ชิป ESP32-S2 มี WiFi',
    specs: I['iotf-esp32-s2'].specs, tips: espWifi(espTips('SDA = 8, SCL = 9', 'MOSI 35, MISO 37, SCK 36', ['LED บนบอร์ดอยู่ที่ GPIO21'])), code: blinkOn(21) };
  I['iotf-esp32-c3'] = { what: 'ESP32-C3 DevKitM-1 ชิป RISC-V ซิงเกิลคอร์ ราคาถูก ขาน้อย มี WiFi + BLE 5',
    specs: ['ESP32-C3 RISC-V 160 MHz · RAM 400 KB', 'GPIO 0–10, 18–21 · ADC ที่ GPIO0–GPIO4', 'WiFi 2.4 GHz · Bluetooth 5 (LE) · ESP-NOW'],
    tips: espWifi(espTips('SDA = 8, SCL = 9', 'MOSI 6, MISO 5, SCK 4, SS 7', ['LED RGB บนบอร์ดอยู่ที่ GPIO8', 'GPIO18/19 คือขา USB ถ้าใช้จะเสียบ USB ไม่ได้'])), code: blinkOn(8) };
  I['iotf-esp32-c6'] = { what: 'ESP32-C6 DevKitC-1 ชิป RISC-V รองรับ WiFi 6, BLE 5, Zigbee และ Thread (Matter)',
    specs: ['ESP32-C6 RISC-V 160 MHz · RAM 512 KB', 'ADC ที่ GPIO0–GPIO6', 'WiFi 6 (2.4 GHz) · Bluetooth 5 · IEEE 802.15.4 (Zigbee/Thread)'],
    tips: espWifi(espTips('SDA = 23, SCL = 22', 'MOSI 19, MISO 20, SCK 21, SS 18', ['LED RGB บนบอร์ดอยู่ที่ GPIO8', 'จำลองได้แค่ WiFi · Zigbee/Thread ยังจำลองไม่ได้'])), code: blinkOn(8) };
  I['iotf-esp32-h2'] = { what: 'ESP32-H2 DevKitM-1 สำหรับ Zigbee / Thread / BLE ไม่มี WiFi',
    specs: ['ESP32-H2 RISC-V 96 MHz · RAM 320 KB', 'ADC ที่ GPIO1–GPIO5', 'Bluetooth 5 (LE) · IEEE 802.15.4 (Zigbee/Thread) · ไม่มี WiFi'],
    tips: espTips('SDA = 12, SCL = 22', 'MOSI 25, MISO 11, SCK 10, SS 0', ['LED RGB บนบอร์ดอยู่ที่ GPIO8', 'ไม่มี WiFi ใช้คำสั่ง WiFi / ESP-NOW ไม่ได้', 'ตำแหน่งขาเป็นการวาดโดยประมาณ']), code: blinkOn(8) };
  I['iotf-esp32-p4'] = { what: 'ESP32-P4 Function EV Board ชิปประสิทธิภาพสูงสำหรับจอ/กล้อง/มัลติมีเดีย ใช้ ESP32-C6 บนบอร์ดทำ WiFi',
    specs: ['ESP32-P4 RISC-V ดูอัลคอร์ 400 MHz · PSRAM 32 MB', 'Header 40 ขา (เหมือน Raspberry Pi)', 'WiFi 6 / BLE 5 ผ่าน ESP32-C6 บนบอร์ด'],
    tips: espTips('SDA = 7, SCL = 8', 'MOSI 32, MISO 33, SCK 36, SS 26', ['ไม่มี LED ที่ตั้งโปรแกรมได้บนบอร์ด ต่อ LED ภายนอกเอง', 'ตำแหน่งขา header 40 ขาเป็นการวาดโดยประมาณ', 'จอ MIPI-DSI และกล้องยังจำลองไม่ได้']), code: blinkOn(20) };
  const screenTips = ['จอในตัวเขียนด้วย TFT_eSPI หรือ Adafruit_ILI9341 ได้เลย ไม่ต้องต่อสาย', 'ไลบรารี LVGL ยังจำลองไม่ได้'];
  const tftCode = (rot, title) => `#include <TFT_eSPI.h>\nTFT_eSPI tft = TFT_eSPI();\nvoid setup() {\n  tft.init();\n  tft.setRotation(${rot});\n  tft.fillScreen(TFT_BLACK);\n  tft.setTextColor(TFT_WHITE);\n  tft.setTextDatum(MC_DATUM);\n  tft.drawString("${title}", tft.width() / 2, tft.height() / 2, 4);\n}\nvoid loop() {}`;
  I['iotf-esp32-s3-box3'] = { what: 'ESP32-S3-BOX-3 ชุดพัฒนาสำเร็จรูปของ Espressif มีจอสัมผัส 2.4" ลำโพง ไมค์ และช่อง PMOD สำหรับต่อเซ็นเซอร์',
    specs: ['ESP32-S3 · Flash 16 MB · PSRAM 16 MB', 'จอ 2.4" 320×240 (ILI9342C) แบบสัมผัส', 'WiFi 2.4 GHz · BLE 5', 'ช่องต่อด้านล่าง: GPIO 9–14, 21, 38–42 + 3V3/GND'],
    tips: screenTips.concat(['I2C ด้านล่าง: SDA = 41, SCL = 40', 'จอสัมผัส ลำโพง และไมค์ยังจำลองไม่ได้', 'ตำแหน่งขาเป็นการวาดโดยประมาณ']), code: tftCode(0, 'S3-BOX-3') };
  I['iotf-m5-cores3'] = { what: 'M5Stack CoreS3 กล่องสำเร็จรูป ESP32-S3 มีจอสัมผัส 2" กล้อง ลำโพง แบตเตอรี่ และพอร์ต Grove A/B/C',
    specs: ['ESP32-S3 · Flash 16 MB · PSRAM 8 MB', 'จอ 2" 320×240 แบบสัมผัส', 'PORT.A = I2C (SDA 2, SCL 1) · PORT.B = GPIO 8, 9 · PORT.C = UART (RX 18, TX 17)', 'WiFi 2.4 GHz · BLE 5'],
    tips: ['ใช้ #include <M5CoreS3.h> หรือ <M5Unified.h> แล้วเรียก M5.begin()', 'เขียนจอด้วย M5.Lcd หรือ M5.Display (คำสั่งเหมือน TFT_eSPI)', 'ปุ่มสัมผัส กล้อง และ IMU ยังจำลองไม่ได้'],
    code: '#include <M5CoreS3.h>\nvoid setup() {\n  M5.begin();\n  M5.Lcd.fillScreen(TFT_BLACK);\n  M5.Lcd.setTextSize(3);\n  M5.Lcd.setCursor(20, 20);\n  M5.Lcd.println("Hello M5");\n}\nvoid loop() {\n  M5.update();\n}' };
  I['iotf-esp32-cyd'] = { what: 'ESP32-2432S028R หรือ "Cheap Yellow Display" ESP32 ธรรมดาที่มีจอสัมผัส 2.8" ติดมาในตัว ราคาถูก นิยมทำหน้าจอแสดงผล IoT',
    specs: ['ESP32 (WROOM) 240 MHz · Flash 4 MB', 'จอ 2.8" 240×320 ILI9341 + ทัชสกรีน XPT2046', 'LED RGB (GPIO4, 16, 17 ติดเมื่อ LOW) · LDR ที่ GPIO34 · ลำโพงที่ GPIO26', 'ช่องต่อ P3: GPIO 35, 22, 21 · CN1: GPIO 22, 27 · P1: TX/RX'],
    tips: screenTips.concat(['setRotation(1) = จอแนวนอน', 'ขาว่างให้ใช้มีน้อย: 22, 27 (และ 35 อ่านอย่างเดียว)', 'I2C ที่ CN1: SDA = 27, SCL = 22']), code: tftCode(1, 'Hello CYD') };
  const xiaoTips = (i2c, led) => ['เขียนชื่อขาแบบ D0–D10 ในโค้ดได้ เช่น pinMode(D2, OUTPUT)', `I2C: ${i2c}`, led, 'ขาทำงานที่ 3.3V', 'ขนาดเล็กมาก (21×17.5 มม.) เสียบเบรดบอร์ดได้'];
  I['iotf-xiao-esp32c3'] = { what: 'Seeed Studio XIAO ESP32-C3 บอร์ดจิ๋ว RISC-V มี WiFi + BLE 5', specs: ['ESP32-C3 160 MHz · 11 ขา D0–D10', 'อนาล็อก A0–A2 (D0–D2)', 'WiFi 2.4 GHz · BLE 5'], tips: xiaoTips('SDA = D4, SCL = D5', 'ไม่มี LED ที่ตั้งโปรแกรมได้ ต่อ LED ภายนอก'), code: blinkOn('D10') };
  I['iotf-xiao-esp32c6'] = { what: 'Seeed Studio XIAO ESP32-C6 บอร์ดจิ๋ว WiFi 6 + BLE 5 + Zigbee/Thread', specs: ['ESP32-C6 160 MHz · 11 ขา D0–D10', 'อนาล็อก A0–A2 (D0–D2)', 'WiFi 6 · BLE 5 · Zigbee/Thread'], tips: xiaoTips('SDA = D4, SCL = D5', 'LED บนบอร์ดอยู่ที่ GPIO15 (LED_BUILTIN)'), code: blinkOn('LED_BUILTIN') };
  I['iotf-xiao-esp32s3'] = { what: 'Seeed Studio XIAO ESP32-S3 บอร์ดจิ๋วดูอัลคอร์ มี PSRAM 8 MB เหมาะกับงาน AI เล็ก ๆ', specs: ['ESP32-S3 240 MHz · PSRAM 8 MB · 11 ขา D0–D10', 'อนาล็อก A0–A5, A8–A10', 'WiFi 2.4 GHz · BLE 5'], tips: xiaoTips('SDA = D4, SCL = D5', 'LED บนบอร์ดอยู่ที่ GPIO21 (LED_BUILTIN)'), code: blinkOn('LED_BUILTIN') };
  // Raspberry Pi Pico family
  const picoTips = ['เขียนเลขขาตามชื่อ GP เช่น GP15 → pinMode(15, OUTPUT)', 'อ่าน analog ได้ 3 ขา: GP26 (A0), GP27 (A1), GP28 (A2) ค่า 0–1023', 'I2C: SDA = GP4, SCL = GP5 · SPI: MOSI GP19, MISO GP16, SCK GP18', 'ขาทำงานที่ 3.3V ห้ามป้อน 5V · VBUS = 5V จาก USB'];
  const picoCode = 'void setup() {\n  Serial.begin(115200);\n  pinMode(LED_BUILTIN, OUTPUT);\n}\nvoid loop() {\n  digitalWrite(LED_BUILTIN, !digitalRead(LED_BUILTIN));\n  delay(500);\n}';
  I['iotf-pi-pico'] = { what: 'Raspberry Pi Pico บอร์ดไมโครคอนโทรลเลอร์ราคาถูก ชิป RP2040 ดูอัลคอร์ (ไม่มี WiFi)', specs: ['RP2040 ดูอัลคอร์ Cortex-M0+ 133 MHz · RAM 264 KB · Flash 2 MB', 'GPIO 26 ขา (GP0–GP22, GP26–GP28) · PWM ทุกขา', 'ADC 12 บิต 3 ช่อง (ในจำลองให้ค่า 0–1023 แบบ Arduino)'], tips: picoTips.concat(['LED บนบอร์ดอยู่ที่ GP25']), code: picoCode };
  I['iotf-pi-pico-w'] = { what: 'Raspberry Pi Pico W = Pico ที่มี WiFi + Bluetooth (ชิป CYW43439)', specs: I['iotf-pi-pico'].specs.concat(['WiFi 2.4 GHz · Bluetooth 5.2']), tips: picoTips.concat(['WiFi ใช้ #include <WiFi.h> (Arduino-Pico)', 'LED บนบอร์ดต่อผ่านชิป WiFi ใช้ LED_BUILTIN']), code: picoCode };
  I['iotf-pi-pico2'] = { what: 'Raspberry Pi Pico 2 รุ่นใหม่ ชิป RP2350 เร็วขึ้น หน่วยความจำมากขึ้น ขาเหมือน Pico เดิม', specs: ['RP2350 ดูอัลคอร์ Cortex-M33 150 MHz · RAM 520 KB · Flash 4 MB', 'ขาเหมือน Pico รุ่นแรกทุกตำแหน่ง'], tips: picoTips.concat(['LED บนบอร์ดอยู่ที่ GP25']), code: picoCode };
  I['iotf-pi-pico2-w'] = { what: 'Raspberry Pi Pico 2 W = Pico 2 ที่มี WiFi + Bluetooth', specs: I['iotf-pi-pico2'].specs.concat(['WiFi 2.4 GHz · Bluetooth 5.2']), tips: picoTips.concat(['WiFi ใช้ #include <WiFi.h>']), code: picoCode };
  // STM32 Nucleo
  const stTips = ['ขาเขียนแบบ Arduino ได้เลย (D2–D13, A0–A5)', 'ขาทำงานที่ 3.3V (ส่วนใหญ่ทน 5V ได้ แต่ analog ห้ามเกิน 3.3V)', 'LED สีเขียวบนบอร์ด (LD) อยู่ที่ D13 (LED_BUILTIN)', 'มี ST-LINK บนบอร์ดสำหรับอัปโหลดและ Serial'];
  I['iotf-nucleo-c031c6'] = { what: 'STM32 Nucleo-64 C031C6 บอร์ดทดลองจาก ST ชิป ARM Cortex-M0+ ขาวางแบบ Arduino UNO (ใช้ shield ได้)', specs: ['STM32C031C6 Cortex-M0+ 48 MHz · Flash 32 KB · RAM 12 KB', 'Header แบบ Arduino UNO + ST morpho', 'ADC 12 บิต (ในจำลองให้ค่า 0–1023)', 'ไม่มี WiFi'], tips: stTips.concat(['I2C: SDA = D14/A4, SCL = D15/A5', 'ปุ่ม USER (สีน้ำเงิน) ยังกดในจำลองไม่ได้']), code: unoBase.code };
  I['iotf-nucleo-l031k6'] = { what: 'STM32 Nucleo-32 L031K6 บอร์ดเล็กประหยัดพลังงาน ขาวางแบบ Arduino Nano', specs: ['STM32L031K6 Cortex-M0+ 32 MHz · Flash 32 KB · RAM 8 KB', 'ขาแบบ Arduino Nano · ไม่มี WiFi'], tips: stTips.concat(['I2C: SDA = D4, SCL = D5']), code: unoBase.code };
  I['iotf-attiny85'] = { what: 'ชิป ATtiny85 ตัวเดียวแบบ 8 ขา (DIP-8) ใช้ทำโปรเจกต์จิ๋วที่ใช้ขาไม่เยอะ', specs: ['ATtiny85 8 MHz (ภายใน) · Flash 8 KB · RAM 512 B', 'ขา I/O 5 ขา PB0–PB4 (PB5 = RESET)', 'ไฟเลี้ยง 2.7–5.5V ที่ขา VCC (ขา 8) · GND ขา 4', 'PWM ที่ PB0, PB1, PB4 · อนาล็อก PB2 (A1), PB4 (A2), PB3 (A3)'],
    tips: ['ต้องต่อ VCC และ GND เอง (ชิปเปล่า ไม่มีวงจรไฟ)', 'ไม่มี Serial ฮาร์ดแวร์และไม่มี LED บนชิป ต่อ LED + ตัวต้านทานที่ PB0 หรือ PB1', 'จุดเล็ก ๆ บนตัวชิปคือขา 1 (PB5/RESET)'], code: 'void setup() {\n  pinMode(0, OUTPUT); // PB0\n}\nvoid loop() {\n  digitalWrite(0, HIGH); delay(500);\n  digitalWrite(0, LOW);  delay(500);\n}' };
  I.franzininho = { what:'บอร์ดเล็กชิป ATtiny85 มี 6 ขา (PB0–PB5) เหมาะกับงานง่าย ๆ ขนาดเล็ก', specs: ['ATtiny85 · Flash 8 KB · RAM 512 B', 'ไฟ 5V · PWM ที่ PB0, PB1, PB4 · อนาล็อก PB2–PB5'], tips: ['ไม่มี Serial ฮาร์ดแวร์', 'LED บนบอร์ดอยู่ที่ PB1'] };

  /* ---------- lights & sound ---------- */
  I.led = { what: 'หลอดไฟ LED ขาไม่เท่ากัน ขายาวคือ + (Anode) ขาสั้นคือ − (Cathode) กระแสไหลได้ทางเดียว',
    pins: { A: 'ขา + (Anode, ขายาว) → ขา GPIO ผ่านตัวต้านทาน 220–330 Ω', C: 'ขา − (Cathode, ขาสั้น) → GND' },
    specs: ['แรงดันตกคร่อม: แดง/เหลือง ~2V · เขียว/น้ำเงิน/ขาว ~3V', 'กระแสใช้งาน 10–20 mA (สูงสุด ~30 mA)'],
    tips: ['ต้องมีตัวต้านทานจำกัดกระแสเสมอ ไม่งั้น LED หรือขาบอร์ดเสีย', 'หรี่ไฟได้ด้วย analogWrite (PWM)', 'ต่อกลับขั้วแล้วไฟไม่ติด แต่ไม่เสีย'],
    block: 'ขาดิจิทัล → "ตั้งขา … เป็น HIGH/LOW"', code: 'pinMode(2, OUTPUT);\ndigitalWrite(2, HIGH);   // ติด\nanalogWrite(2, 128);     // ความสว่างครึ่งหนึ่ง' };
  I['rgb-led'] = { what: 'LED 3 สีในหลอดเดียว ผสมแดง เขียว น้ำเงิน ได้ทุกสี ด้วย PWM แต่ละขา', pins: { R: 'สีแดง → ขา PWM ผ่าน 220 Ω', G: 'สีเขียว → ขา PWM ผ่าน 220 Ω', B: 'สีน้ำเงิน → ขา PWM ผ่าน 220 Ω', COM: 'ขาร่วม → GND (แบบ Common Cathode) หรือ 5V/3.3V (แบบ Common Anode)' },
    tips: ['แบบ Common Anode ค่ากลับด้าน: analogWrite 0 = สว่างสุด', 'ผสมสี: แดง+เขียว = เหลือง · แดง+น้ำเงิน = ม่วง · ทั้งหมด = ขาว'], code: 'analogWrite(R_PIN, 255);\nanalogWrite(G_PIN, 100);\nanalogWrite(B_PIN, 0);   // สีส้ม' };
  I['led-bar-graph'] = { what: 'LED 10 ดวงเรียงเป็นแถบ ใช้แสดงระดับ เช่น ระดับเสียง ระดับน้ำ', pins: { A1: 'Anode ดวงที่ 1–10 (A1–A10) → ขา GPIO ผ่านตัวต้านทานแต่ละดวง', C1: 'Cathode ดวงที่ 1–10 (C1–C10) → GND' }, tips: ['แต่ละดวงต้องมีตัวต้านทานของตัวเอง'] };
  const neo = { what: 'LED สี RGB ที่ควบคุมทีละดวงได้ด้วยสายข้อมูลเส้นเดียว (WS2812B) ต่อพ่วงกันได้หลายร้อยดวง',
    pins: { DIN: 'ข้อมูลเข้า → ขา GPIO ของบอร์ด', DOUT: 'ข้อมูลออก → ต่อ DIN ของแผงถัดไป (ไม่ต่อก็ได้)', VCC: 'ไฟ 5V', VDD: 'ไฟ 5V', GND: 'กราวด์', VSS: 'กราวด์' },
    specs: ['ไฟ 5V · กินกระแสสูงสุด ~60 mA ต่อดวงที่สีขาวสว่างสุด', 'ไลบรารี Adafruit_NeoPixel'], tips: ['หลายดวงควรใช้ไฟเลี้ยงแยก อย่าดึงจากบอร์ด', 'ใส่ตัวต้านทาน 330 Ω ที่สายข้อมูลกันสัญญาณกระชาก (บอร์ดจริง)'],
    code: '#include <Adafruit_NeoPixel.h>\nAdafruit_NeoPixel px(16, 5, NEO_GRB + NEO_KHZ800);\nvoid setup() { px.begin(); }\nvoid loop() {\n  px.setPixelColor(0, px.Color(255, 0, 0)); // ดวงแรกสีแดง\n  px.show();\n}' };
  I['led-ring'] = neo; I.neopixel = neo; I['neopixel-matrix'] = Object.assign({}, neo, { what: 'แผง NeoPixel 8×8 (64 ดวง) ควบคุมทีละดวงได้ ใช้ทำตัวอักษรวิ่งหรือรูปภาพ' });
  I.buzzer = { what: 'ลำโพงเปียโซขนาดเล็ก ส่งเสียงตามความถี่ที่สั่งด้วย tone()', pins: { 1: 'ขา − → GND', 2: 'ขา + → ขา GPIO' },
    specs: ['เสียงชัดช่วง ~2–4 kHz', 'แบบ Passive ต้องใช้ tone() · แบบ Active ใส่ HIGH ก็ดังเลย'], tips: ['tone(ขา, ความถี่, เวลา) · noTone(ขา) หยุดเสียง', 'โน้ต C4 = 262 Hz, A4 = 440 Hz'],
    block: 'เอาต์พุต → "เล่นเสียง"', code: 'tone(4, 1000, 200);  // 1 kHz นาน 0.2 วินาที\ndelay(300);\nnoTone(4);' };

  /* ---------- displays ---------- */
  const lcd = { what: 'จอตัวอักษร ต่อผ่าน I2C ใช้สายแค่ 4 เส้น (VCC, GND, SDA, SCL) แสดงข้อความภาษาอังกฤษและตัวเลข',
    pins: { VSS: 'กราวด์', VDD: 'ไฟ 5V', SDA: 'I2C ข้อมูล → ESP32 D21 · Uno A4', SCL: 'I2C นาฬิกา → ESP32 D22 · Uno A5' },
    specs: ['ไฟ 5V (โมดูล I2C PCF8574)', 'แอดเดรส I2C ปกติ 0x27 (บางรุ่น 0x3F)', 'ไลบรารี LiquidCrystal_I2C'], tips: ['ในตัวจำลองต่อแค่ SDA, SCL, VDD, VSS ก็พอ', 'ถ้าจอจริงไม่ขึ้นตัวหนังสือ ลองหมุนวอลุ่มหลังจอปรับความคมชัด', 'แสดงภาษาไทยไม่ได้'],
    block: 'จอแสดงผล → "LCD แสดงข้อความ"', code: '#include <LiquidCrystal_I2C.h>\nLiquidCrystal_I2C lcd(0x27, 16, 2);\nvoid setup() {\n  lcd.init(); lcd.backlight();\n  lcd.setCursor(0, 0); lcd.print("Hello WJSIM");\n}\nvoid loop() {}' };
  I.lcd1602 = lcd; I.lcd2004 = Object.assign({}, lcd, { what: 'จอตัวอักษร 20 ตัว × 4 บรรทัด ต่อผ่าน I2C', code: lcd.code.replace('16, 2', '20, 4') });
  I.ssd1306 = { what: 'จอ OLED ขาว-ดำ 128×64 จุด คมชัด กินไฟน้อย วาดรูป ตัวหนังสือ กราฟได้',
    pins: { DATA: 'I2C ข้อมูล (SDA) → ESP32 D21 · Uno A4', CLK: 'I2C นาฬิกา (SCL) → ESP32 D22 · Uno A5', VIN: 'ไฟ 3.3–5V', '3V3': 'ไฟ 3.3V (เลือกใช้ VIN หรือ 3V3)', GND: 'กราวด์', DC: 'ใช้เฉพาะโหมด SPI', RST: 'ใช้เฉพาะโหมด SPI', CS: 'ใช้เฉพาะโหมด SPI' },
    specs: ['128×64 พิกเซล · I2C แอดเดรส 0x3C', 'ไลบรารี Adafruit_SSD1306 + Adafruit_GFX'], tips: ['ต้องเรียก display.display() ทุกครั้งหลังวาด ภาพถึงจะขึ้น'],
    block: 'จอแสดงผล → "OLED แสดงข้อความ"', code: '#include <Adafruit_SSD1306.h>\nAdafruit_SSD1306 display(128, 64, &Wire);\nvoid setup() {\n  display.begin(SSD1306_SWITCHCAPVCC, 0x3C);\n  display.clearDisplay();\n  display.setTextSize(2); display.setTextColor(WHITE);\n  display.setCursor(0, 0); display.print("Hi!");\n  display.display();\n}\nvoid loop() {}' };
  I.ili9341 = { what: 'จอสี TFT 2.4–2.8 นิ้ว 240×320 ต่อแบบ SPI แสดงรูป กราฟ ตัวหนังสือหลายสี', pins: { 'D/C': 'Data/Command → ขา GPIO', LED: 'ไฟพื้นหลัง → 3.3V' }, specs: ['240×320 พิกเซล สี 16 บิต · SPI', 'ไลบรารี Adafruit_ILI9341'], tips: ['ESP32: MOSI D23, SCK D18, MISO D19'] };
  I['7segment'] = { what: 'ตัวเลข 7 ส่วน (a–g) + จุด แสดงตัวเลข 0–9', pins: { A: 'ส่วน a–g และ DP → ขา GPIO ผ่านตัวต้านทานส่วนละตัว', 'COM.1': 'ขาร่วม → GND (Common Cathode) หรือไฟ + (Common Anode)', 'COM.2': 'ขาร่วม (ต่อเหมือน COM.1)' }, tips: ['เลข 1 = ส่วน b, c · เลข 8 = ทุกส่วน'] };

  /* ---------- sensors ---------- */
  I.dht22 = { what: 'วัดอุณหภูมิและความชื้นสัมพัทธ์ในอากาศ ส่งข้อมูลดิจิทัลผ่านสายเส้นเดียว',
    pins: { VCC: 'ไฟ 3.3–5V', SDA: 'ข้อมูล (DATA) → ขา GPIO ใดก็ได้', NC: 'ไม่ใช้', GND: 'กราวด์' },
    specs: ['อุณหภูมิ −40 ถึง 80 °C (±0.5 °C)', 'ความชื้น 0–100 %RH (±2–5 %)', 'อ่านได้ทุก 2 วินาที', 'ไลบรารี DHT sensor library'], tips: ['อ่านถี่กว่า 2 วินาทีจะได้ค่าเดิมหรือ NaN', 'บอร์ดจริงใส่ตัวต้านทาน 10 kΩ ระหว่าง DATA กับ VCC'],
    block: 'เซ็นเซอร์ → "อุณหภูมิ/ความชื้น DHT"', code: '#include <DHT.h>\nDHT dht(15, DHT22);\nvoid setup() { Serial.begin(115200); dht.begin(); }\nvoid loop() {\n  Serial.println(dht.readTemperature());\n  Serial.println(dht.readHumidity());\n  delay(2000);\n}' };
  I['iotf-dht11'] = Object.assign({}, I.dht22, { what: 'วัดอุณหภูมิและความชื้น รุ่นประหยัด ละเอียดน้อยกว่า DHT22', pins: { VCC: 'ไฟ 3.3–5V', DATA: 'ข้อมูล → ขา GPIO ใดก็ได้', GND: 'กราวด์' }, specs: ['อุณหภูมิ 0–50 °C (±2 °C)', 'ความชื้น 20–90 %RH (±5 %)', 'อ่านได้ทุก 1 วินาที'], code: I.dht22.code.replace('DHT22', 'DHT11') });
  I['hc-sr04'] = { what: 'วัดระยะทางด้วยคลื่นอัลตราโซนิก ยิงเสียงออกไปแล้วจับเวลาที่เสียงสะท้อนกลับ',
    pins: { VCC: 'ไฟ 5V (ESP32 ใช้ขา VIN)', TRIG: 'สั่งยิงคลื่น → ขา GPIO (output)', ECHO: 'สัญญาณสะท้อนกลับ → ขา GPIO (input)', GND: 'กราวด์' },
    specs: ['ระยะ 2–400 cm · ความแม่น ~3 mm', 'มุมกว้าง ~15°', 'ระยะ (cm) = เวลา (µs) ÷ 58'], tips: ['บอร์ดจริง: ECHO ออก 5V ถ้าใช้ ESP32 ควรแบ่งแรงดันลงเหลือ 3.3V', 'วัตถุนุ่มหรือเอียงสะท้อนเสียงไม่ดี ค่าจะเพี้ยน'],
    block: 'เซ็นเซอร์ → "ระยะทาง (cm)"', code: 'digitalWrite(TRIG, LOW); delayMicroseconds(2);\ndigitalWrite(TRIG, HIGH); delayMicroseconds(10);\ndigitalWrite(TRIG, LOW);\nlong cm = pulseIn(ECHO, HIGH) / 58;' };
  I['pir-motion-sensor'] = { what: 'ตรวจจับคนหรือสัตว์ที่เคลื่อนไหวจากความร้อน (อินฟราเรด) ออก HIGH เมื่อเจอการเคลื่อนไหว', pins: { OUT: 'HIGH = มีการเคลื่อนไหว → ขา GPIO' },
    specs: ['ไฟ 5V (ทำงาน 4.5–20V) · ขาออก 3.3V', 'ระยะ ~3–7 m มุม ~110°', 'ปรับความไวและเวลาค้างได้ด้วยวอลุ่มบนโมดูล'], tips: ['หลังจ่ายไฟต้องรอ ~30–60 วินาทีให้เซ็นเซอร์พร้อม (บอร์ดจริง)'], block: 'เซ็นเซอร์ → "ตรวจจับการเคลื่อนไหว"', code: 'pinMode(13, INPUT);\nif (digitalRead(13) == HIGH) Serial.println("มีคน!");' };
  const amod = (what, specs, tips, extra = {}) => Object.assign({ what, specs, tips: (tips || []).concat(['AO ให้ค่าละเอียด · DO ให้แค่ เกิน/ไม่เกิน ค่าที่ตั้งด้วยวอลุ่ม']), code: 'int v = analogRead(34);   // ' + ADC_NOTE.split(' · ')[0] + '\nSerial.println(v);' }, extra);
  I['photoresistor-sensor'] = amod('วัดความสว่างด้วย LDR ยิ่งสว่างค่ายิ่งเปลี่ยน ใช้ทำไฟเปิดอัตโนมัติตอนมืด', ['ไฟ 3.3–5V', 'AO: แรงดันตามความสว่าง'], ['ในตัวจำลองลากแถบความสว่างได้ตอนรัน'], { block: 'เซ็นเซอร์ → "ค่าแสง"' });
  I['gas-sensor'] = amod('MQ-2 ตรวจจับแก๊สติดไฟและควัน (LPG, โพรเพน, ไฮโดรเจน, ควัน) ค่ายิ่งสูงยิ่งมีแก๊สมาก', ['ไฟ 5V · ฮีตเตอร์กินไฟ ~150 mA', 'วัด 200–10000 ppm'], ['บอร์ดจริงต้องอุ่นเครื่อง 1–2 นาทีก่อนค่าจะนิ่ง']);
  I['flame-sensor'] = amod('ตรวจจับเปลวไฟด้วยแสงอินฟราเรดช่วง 760–1100 nm', ['ไฟ 3.3–5V', 'ระยะ ~1 m มุม ~60°'], ['DO = LOW เมื่อเจอไฟ (โมดูลส่วนใหญ่)']);
  I['small-sound-sensor'] = amod('ไมโครโฟนตรวจจับระดับเสียง ใช้ทำปรบมือเปิดไฟ', ['ไฟ 3.3–5V'], ['วัดความดังได้ แต่ไม่ได้อัดเสียง']); I['big-sound-sensor'] = I['small-sound-sensor'];
  I['ntc-temperature-sensor'] = { what: 'วัดอุณหภูมิด้วยเทอร์มิสเตอร์ NTC ความต้านทานลดลงเมื่อร้อนขึ้น', pins: { OUT: 'สัญญาณอนาล็อก → ขาที่อ่าน analog ได้' }, specs: ['NTC 10 kΩ ที่ 25 °C · β = 3950', 'ช่วง −40 ถึง 125 °C'], tips: [ADC_NOTE], block: 'เซ็นเซอร์ → "อุณหภูมิ NTC"' };
  I['heart-beat-sensor'] = { what: 'วัดชีพจรจากแสงที่ผ่านปลายนิ้ว ให้สัญญาณเป็นจังหวะตามหัวใจเต้น', pins: { OUT: 'สัญญาณ → ขาที่อ่าน analog ได้' }, specs: ['ไฟ 3.3–5V'], tips: ['ตั้งค่า BPM ในตัวจำลองได้ตอนรัน'] };
  I['tilt-switch'] = { what: 'สวิตช์เอียง มีลูกบอลโลหะข้างใน เอียงแล้ววงจรเปิดหรือปิด', pins: { OUT: 'สัญญาณ → ขา GPIO (ใช้ INPUT_PULLUP)' }, tips: ['ตรวจจับได้แค่ เอียง/ไม่เอียง ไม่บอกมุม ถ้าอยากรู้มุมใช้ MPU6050'] };
  I.mpu6050 = { what: 'เซ็นเซอร์วัดความเร่ง 3 แกนและไจโร 3 แกน (IMU) ใช้หามุมเอียง การเคลื่อนไหว การล้ม', pins: { XDA: 'ต่อเซ็นเซอร์เสริม (ไม่ต้องต่อ)', XCL: 'ต่อเซ็นเซอร์เสริม (ไม่ต้องต่อ)', AD0: 'เลือกแอดเดรส: ไม่ต่อ/GND = 0x68 · VCC = 0x69' },
    specs: ['ไฟ 3.3–5V (มีเรกูเลเตอร์บนโมดูล)', 'ความเร่ง ±2/4/8/16 g · ไจโร ±250–2000 °/s', 'I2C แอดเดรส 0x68 · ไลบรารี Adafruit_MPU6050'], tips: ['มุมเอียง = atan2(ay, az) × 57.3', 'บล็อก MPU6050 ให้มุมเอียงหน้า-หลัง/ซ้าย-ขวาเป็นองศาได้เลย'],
    block: 'เซ็นเซอร์ → "MPU6050 ค่า …"', code: '#include <Adafruit_MPU6050.h>\nAdafruit_MPU6050 mpu;\nsensors_event_t a, g, t;\nvoid setup() { Wire.begin(); mpu.begin(); }\nvoid loop() {\n  mpu.getEvent(&a, &g, &t);\n  Serial.println(a.acceleration.z);\n  delay(200);\n}' };
  I['iotf-ph'] = { what: 'วัดค่าความเป็นกรด-ด่างของน้ำ (pH 0–14) pH 7 = เป็นกลาง น้อยกว่า = กรด มากกว่า = ด่าง', pins: { Po: 'สัญญาณ pH → ขาที่อ่าน analog ได้' }, specs: ['ไฟ 5V · ช่วง pH 0–14', 'ในตัวจำลอง: pH = 7 + (2.5 − V) × 3.5 โดยประมาณ'], tips: ['หัววัดจริงต้องคาลิเบรตด้วยน้ำยา pH 4 และ 7', 'เก็บหัววัดในน้ำยาเก็บรักษา ห้ามปล่อยให้แห้ง', ADC_NOTE], block: 'เซ็นเซอร์ → "ค่า pH"' };
  I['iotf-tds'] = { what: 'วัดปริมาณสารที่ละลายในน้ำ (TDS) หน่วย ppm ใช้ดูความสะอาดของน้ำดื่ม', pins: { A: 'สัญญาณ → ขาที่อ่าน analog ได้' }, specs: ['ไฟ 3.3–5V · ช่วง 0–1000 ppm', 'น้ำดื่มทั่วไป 50–300 ppm'], tips: ['ค่าเปลี่ยนตามอุณหภูมิ ถ้าแม่นต้องชดเชยด้วย DS18B20', ADC_NOTE], block: 'เซ็นเซอร์ → "ค่า TDS (ppm)"' };
  I['iotf-ds18b20'] = { what: 'วัดอุณหภูมิแบบหัวกันน้ำ จุ่มในน้ำหรือดินได้ ต่อหลายตัวบนสายเส้นเดียวได้ (1-Wire)', pins: { DATA: 'ข้อมูล 1-Wire → ขา GPIO (บอร์ดจริงต้องมี 4.7 kΩ ไป VCC)' }, specs: ['−55 ถึง 125 °C (±0.5 °C)', 'ไฟ 3–5.5V · ไลบรารี OneWire + DallasTemperature'],
    block: 'เซ็นเซอร์ → "อุณหภูมิ DS18B20"', code: '#include <OneWire.h>\n#include <DallasTemperature.h>\nOneWire ow(4);\nDallasTemperature ds(&ow);\nvoid setup() { Serial.begin(115200); ds.begin(); }\nvoid loop() {\n  ds.requestTemperatures();\n  Serial.println(ds.getTempCByIndex(0));\n  delay(1000);\n}' };
  I['iotf-soil'] = amod('วัดความชื้นในดิน เสียบลงดิน ดินยิ่งแห้งค่ายิ่งสูง (แบบ resistive) ใช้ทำรดน้ำต้นไม้อัตโนมัติ', ['ไฟ 3.3–5V'], ['แบบขาเหล็กจริงจะกัดกร่อน ควรจ่ายไฟเฉพาะตอนอ่าน', ADC_NOTE], { block: 'เซ็นเซอร์ → "ความชื้นในดิน (%)"' });
  I['iotf-rain'] = amod('ตรวจจับน้ำฝน แผ่นรับน้ำเปียกมากค่ายิ่งเปลี่ยนมาก', ['ไฟ 3.3–5V'], []);
  I['iotf-waterlevel'] = { what: 'วัดระดับน้ำจากแถบตัวนำบนแผ่น น้ำท่วมแถบสูงขึ้นค่ายิ่งสูง', pins: { S: 'สัญญาณ → ขาที่อ่าน analog ได้' }, specs: ['ไฟ 3.3–5V · วัดได้ลึกราว 4 cm'], tips: [ADC_NOTE] };
  I['iotf-float'] = { what: 'ลูกลอยวัดระดับน้ำ น้ำยกลูกลอยขึ้นแล้วสวิตช์ทำงาน ใช้ตัดปั๊มเมื่อน้ำเต็ม', pins: { S: 'สัญญาณ → ขา GPIO (ใช้ INPUT_PULLUP)', '-': 'สายอีกเส้น → GND' }, specs: ['สวิตช์แม่เหล็ก (reed) ข้างใน ไม่ต้องใช้ไฟเลี้ยง'], tips: ['น้ำถึงลูกลอย → ขาอ่านได้ LOW', 'บล็อก: เซ็นเซอร์ดิจิทัล เลือก "น้ำถึงลูกลอย"'], code: 'pinMode(4, INPUT_PULLUP);\nbool full = digitalRead(4) == LOW;' };
  I['iotf-turbidity'] = { what: 'วัดความขุ่นของน้ำ (NTU) ส่องแสงผ่านน้ำแล้ววัดแสงที่ทะลุมาได้', pins: { OUT: 'สัญญาณอนาล็อก → ขาที่อ่าน analog ได้' }, specs: ['ไฟ 5V · 0–3000 NTU', 'น้ำใส ≈ 0 NTU · น้ำประปา < 5 NTU'], tips: ['น้ำใสแรงดันสูง น้ำขุ่นแรงดันต่ำ', ADC_NOTE], block: 'เซ็นเซอร์ → "ความขุ่นของน้ำ (NTU)"' };
  I['iotf-mq135'] = amod('วัดคุณภาพอากาศ ไวต่อ CO2, แอมโมเนีย, ควัน, แอลกอฮอล์ ค่ายิ่งสูงอากาศยิ่งแย่', ['ไฟ 5V · ฮีตเตอร์กินไฟ ~150 mA'], ['บอร์ดจริงต้องอุ่นเครื่องหลายนาที']);
  I['iotf-ir-obstacle'] = { what: 'ตรวจจับสิ่งกีดขวางด้านหน้าด้วยแสงอินฟราเรดสะท้อน ใช้กับหุ่นยนต์หลบหลีก', pins: { OUT: 'LOW = เจอสิ่งกีดขวาง → ขา GPIO' }, specs: ['ไฟ 3.3–5V · ระยะ 2–30 cm (ปรับด้วยวอลุ่ม)'], tips: ['แสงแดดจัดทำให้ตรวจผิดได้'] };
  I['iotf-line'] = { what: 'TCRT5000 แยกพื้นขาวกับเส้นดำ ใช้ทำหุ่นยนต์เดินตามเส้น', specs: ['ไฟ 3.3–5V · ระยะทำงาน 1–25 mm'], tips: ['เส้นดำ → DO = HIGH (ส่วนใหญ่)'] };
  I['iotf-touch'] = { what: 'ปุ่มสัมผัส TTP223 แตะแล้วออก HIGH ไม่มีชิ้นส่วนกด', pins: { SIG: 'HIGH = ถูกแตะ → ขา GPIO' }, specs: ['ไฟ 2–5.5V'] };
  I['iotf-reed'] = { what: 'สวิตช์แม่เหล็ก แม่เหล็กเข้าใกล้แล้วสวิตช์ปิดวงจร ใช้ตรวจประตู/หน้าต่างเปิด-ปิด', pins: { S: 'สัญญาณ → ขา GPIO' }, tips: ['แม่เหล็กอยู่ใกล้ → LOW (ต่อ INPUT_PULLUP)'] };
  I['iotf-sw420'] = { what: 'ตรวจจับการสั่นสะเทือน เช่น การเคาะ การชน', pins: { DO: 'HIGH = มีการสั่น → ขา GPIO' }, specs: ['ไฟ 3.3–5V · ปรับความไวด้วยวอลุ่ม'] };
  const bme = { pins: { SDA: 'I2C ข้อมูล → ESP32 D21 · Uno A4', SCL: 'I2C นาฬิกา → ESP32 D22 · Uno A5', VCC: 'ไฟ 3.3V (โมดูลส่วนใหญ่รับ 5V ได้)' }, code: '#include <Adafruit_BME280.h>\nAdafruit_BME280 bme;\nvoid setup() { Serial.begin(115200); bme.begin(0x76); }\nvoid loop() {\n  Serial.println(bme.readTemperature());\n  Serial.println(bme.readPressure() / 100.0); // hPa\n  delay(1000);\n}' };
  I['iotf-bme280'] = Object.assign({ what: 'วัดอุณหภูมิ ความชื้น และความกดอากาศในตัวเดียว คำนวณความสูงจากระดับน้ำทะเลได้', specs: ['−40 ถึง 85 °C · 0–100 %RH · 300–1100 hPa', 'I2C แอดเดรส 0x76 หรือ 0x77'], block: 'เซ็นเซอร์ → "BME280"' }, bme);
  I['iotf-bmp280'] = Object.assign({ what: 'วัดความกดอากาศและอุณหภูมิ (ไม่มีความชื้น) ใช้หาความสูง', specs: ['300–1100 hPa · ความสูงละเอียด ~1 m', 'I2C แอดเดรส 0x76 หรือ 0x77'] }, bme);
  I['iotf-bh1750'] = { what: 'วัดความสว่างเป็นหน่วยลักซ์ (lux) แม่นกว่า LDR', pins: { SDA: 'I2C ข้อมูล → ESP32 D21 · Uno A4', SCL: 'I2C นาฬิกา → ESP32 D22 · Uno A5', ADDR: 'เลือกแอดเดรส: ไม่ต่อ = 0x23 · VCC = 0x5C' }, specs: ['1–65535 lux · ไฟ 3.3–5V', 'ในบ้าน ~300 lux · กลางแจ้งแดดจัด > 30000 lux'], block: 'เซ็นเซอร์ → "ความสว่าง (lux)"' };
  I['iotf-pms5003'] = { what: 'วัดฝุ่น PM1.0, PM2.5, PM10 ด้วยเลเซอร์ ส่งข้อมูลผ่าน UART', pins: { TX: 'ส่งข้อมูล → ขา RX ของบอร์ด (ESP32 RX2/D16)', RX: 'รับคำสั่ง → ขา TX ของบอร์ด (ไม่ต่อก็ได้)', SET: 'HIGH = ทำงาน (ไม่ต่อก็ได้)', RESET: 'ไม่ต่อก็ได้' }, specs: ['ไฟ 5V · สัญญาณ 3.3V', '0–500 µg/m³ · ค่ามาตรฐานไทย PM2.5 ไม่เกิน 37.5 µg/m³'], block: 'เซ็นเซอร์ → "ฝุ่น PM2.5"' };
  I['iotf-acs712'] = { what: 'วัดกระแสไฟฟ้า AC/DC ด้วยเซ็นเซอร์ Hall ต่ออนุกรมกับโหลด', pins: { OUT: 'แรงดันตามกระแส → ขาที่อ่าน analog ได้' }, specs: ['รุ่น 5A: 185 mV/A · 20A: 100 mV/A · 30A: 66 mV/A', 'กระแส 0 A = ครึ่งหนึ่งของไฟเลี้ยง (2.5V)'], tips: ['งานไฟบ้าน 220V อันตราย ให้ผู้ใหญ่ดูแล'] };
  I['iotf-pzem004t'] = { what: 'วัดไฟบ้าน: แรงดัน กระแส กำลัง พลังงาน ความถี่ ตัวประกอบกำลัง ผ่าน UART', specs: ['80–260V AC · 0–100A (ใช้ CT) · ไลบรารี PZEM004Tv30'], tips: ['ต่อไฟบ้าน 220V อันตรายถึงชีวิต ทำกับไฟจริงต้องมีผู้รู้ดูแล'] };
  I['iotf-yfs201'] = { what: 'วัดอัตราการไหลของน้ำ ใบพัดหมุนส่งพัลส์ออกมา ยิ่งไหลเร็วพัลส์ยิ่งถี่', pins: { OUT: 'พัลส์ → ขา GPIO ที่ใช้ interrupt ได้' }, specs: ['1–30 L/min · ไฟ 5V', 'อัตราไหล (L/min) = ความถี่ (Hz) ÷ 7.5'], tips: ['นับพัลส์ด้วย attachInterrupt แล้วคำนวณทุก 1 วินาที'], block: 'เซ็นเซอร์ → "อัตราการไหลของน้ำ"' };
  I['iotf-salinity'] = { what: 'วัดความเค็มของน้ำเป็น ppt (ส่วนในพันส่วน)', pins: { AO: 'สัญญาณ → ขาที่อ่าน analog ได้' }, specs: ['0–50 ppt · น้ำจืด < 0.5 · น้ำกร่อย 0.5–30 · น้ำทะเล ~35 ppt', 'ในตัวจำลอง 0–3.0V = 0–50 ppt'], tips: [ADC_NOTE], block: 'เซ็นเซอร์ → "ความเค็ม (ppt)"' };
  I['iotf-max30102'] = { what: 'วัดชีพจร (BPM) และออกซิเจนในเลือด (SpO2) จากปลายนิ้ว', pins: { VIN: 'ไฟ 3.3–5V', SDA: 'I2C ข้อมูล → ESP32 D21 · Uno A4', SCL: 'I2C นาฬิกา → ESP32 D22 · Uno A5' }, specs: ['I2C แอดเดรส 0x57', 'SpO2 ปกติ 95–100 %'], tips: ['ไม่ใช่เครื่องมือแพทย์ ใช้เพื่อการเรียนรู้'], block: 'เซ็นเซอร์ → "ชีพจร / SpO2"' };
  I['iotf-loadcell'] = { what: 'แท่งวัดน้ำหนัก ให้สัญญาณเล็กมาก ต้องต่อผ่านโมดูล HX711', pins: { 'E+': 'ไฟเลี้ยง → E+ ของ HX711', 'E-': 'กราวด์ → E− ของ HX711', 'A+': 'สัญญาณ + → A+ ของ HX711', 'A-': 'สัญญาณ − → A− ของ HX711' }, specs: ['มีหลายขนาด 1 kg, 5 kg, 20 kg …'] };

  /* ---------- inputs ---------- */
  const button = { what: 'ปุ่มกดติดปล่อยดับ ขาสองข้างที่อยู่ฝั่งเดียวกัน (1.l–1.r และ 2.l–2.r) เชื่อมกันตลอด กดแล้วสองฝั่งต่อถึงกัน',
    pins: { '1.l': 'ขาฝั่ง 1 → ขา GPIO', '1.r': 'ขาฝั่ง 1 (ต่อกับ 1.l อยู่แล้ว)', '2.l': 'ขาฝั่ง 2 → GND', '2.r': 'ขาฝั่ง 2 (ต่อกับ 2.l อยู่แล้ว)' },
    tips: ['ใช้ INPUT_PULLUP: ไม่กด = HIGH · กด = LOW (ไม่ต้องมีตัวต้านทาน)', 'ปุ่มจริงมีการเด้ง (bounce) ควรหน่วง 20–50 ms'], block: 'อินพุต → "ปุ่มถูกกด"', code: 'pinMode(4, INPUT_PULLUP);\nif (digitalRead(4) == LOW) Serial.println("กดแล้ว");' };
  I.pushbutton = button; I['pushbutton-6mm'] = button;
  I['slide-switch'] = { what: 'สวิตช์เลื่อน 3 ขา ขากลางต่อกับขาซ้ายหรือขวาตามตำแหน่ง', pins: { 1: 'ขาซ้าย → GND (หรือ VCC)', 2: 'ขากลาง → ขา GPIO', 3: 'ขาขวา → VCC (หรือไม่ต่อแล้วใช้ INPUT_PULLUP)' } };
  const pot = { what: 'ตัวต้านทานปรับค่าได้ หมุนแล้วแรงดันที่ขากลางเปลี่ยนจาก 0 ถึงไฟเลี้ยง ใช้ปรับค่าต่าง ๆ เช่น ความสว่าง ความเร็ว',
    pins: { VCC: 'ไฟ 3.3V (ESP32) หรือ 5V (Uno)', SIG: 'ขากลาง (wiper) → ขาที่อ่าน analog ได้', GND: 'กราวด์' }, specs: ['ส่วนใหญ่ 10 kΩ'], tips: [ADC_NOTE, 'แปลงเป็นช่วงที่ต้องการด้วย map() เช่น map(v, 0, 4095, 0, 180)'],
    block: 'อินพุต → "อ่านค่าอนาล็อก"', code: 'int v = analogRead(34);\nint angle = map(v, 0, 4095, 0, 180);' };
  I.potentiometer = pot; I['slide-potentiometer'] = Object.assign({}, pot, { what: 'ตัวต้านทานปรับค่าแบบเลื่อน ทำงานเหมือน Potentiometer' });
  I['analog-joystick'] = { what: 'จอยสติ๊ก 2 แกน (X, Y) และปุ่มกด ให้ค่าอนาล็อกตามตำแหน่ง', pins: { VERT: 'แกนตั้ง → ขาที่อ่าน analog ได้', HORZ: 'แกนนอน → ขาที่อ่าน analog ได้', SEL: 'ปุ่มกด (LOW = กด) → ขา GPIO ใช้ INPUT_PULLUP' }, tips: ['ตรงกลางได้ค่าประมาณครึ่งหนึ่งของค่าสูงสุด', ADC_NOTE] };
  I['membrane-keypad'] = { what: 'ปุ่มกด 16 ปุ่มแบบเมทริกซ์ 4 แถว × 4 คอลัมน์ ใช้ 8 ขา', pins: { R1: 'แถว 1–4 (R1–R4) → ขา GPIO 4 ขา', C1: 'คอลัมน์ 1–4 (C1–C4) → ขา GPIO อีก 4 ขา' }, specs: ['ไลบรารี Keypad'], code: '#include <Keypad.h>\nchar keys[4][4] = {{\'1\',\'2\',\'3\',\'A\'},{\'4\',\'5\',\'6\',\'B\'},{\'7\',\'8\',\'9\',\'C\'},{\'*\',\'0\',\'#\',\'D\'}};\nbyte rows[4] = {19, 18, 5, 17}, cols[4] = {16, 4, 2, 15};\nKeypad kp = Keypad(makeKeymap(keys), rows, cols, 4, 4);\nvoid loop() { char k = kp.getKey(); if (k) Serial.println(k); }' };
  I['ky-040'] = { what: 'ลูกบิดหมุนได้ไม่สุด (Rotary Encoder) บอกทิศทางและจำนวนคลิกที่หมุน มีปุ่มกดในตัว', pins: { CLK: 'สัญญาณ A → ขา GPIO', DT: 'สัญญาณ B → ขา GPIO', SW: 'ปุ่มกด (LOW = กด) → ขา GPIO' }, specs: ['20 คลิกต่อรอบ'] };
  I['dip-switch-8'] = { what: 'สวิตช์เล็ก 8 ตัวในแถวเดียว ใช้ตั้งค่า เช่น แอดเดรส โหมด', pins: { '1a': 'ขา a ของสวิตช์ 1–8 → ขา GPIO', '1b': 'ขา b ของสวิตช์ 1–8 → GND' }, tips: ['ใช้ INPUT_PULLUP: เปิด = LOW'] };
  I['ir-remote'] = { what: 'รีโมทอินฟราเรด กดปุ่มแล้วส่งรหัสไปที่ IR Receiver', tips: ['ต้องมี IR Receiver ในวงจร · ไลบรารี IRremote'] };
  I['ir-receiver'] = { what: 'รับสัญญาณจากรีโมท IR (38 kHz) แล้วถอดรหัสเป็นตัวเลขของแต่ละปุ่ม', pins: { DAT: 'ข้อมูล → ขา GPIO' }, specs: ['ไฟ 3.3–5V · ไลบรารี IRremote'] };
  I['rotary-dialer'] = { what: 'แป้นหมุนโทรศัพท์แบบโบราณ หมุนแล้วนับพัลส์เป็นตัวเลข', pins: { DIAL: 'LOW ขณะกำลังหมุน → ขา GPIO', PULSE: 'พัลส์ตามตัวเลข → ขา GPIO' } };

  /* ---------- breadboards ---------- */
  const bb = { what: 'แผงเสียบอุปกรณ์โดยไม่ต้องบัดกรี รูที่อยู่แถวเดียวกันเชื่อมกันภายใน',
    tips: ['แต่ละคอลัมน์: รู a–e เชื่อมกัน · รู f–j เชื่อมกัน (สองฝั่งร่องกลางไม่เชื่อมกัน)', 'รางไฟสองข้าง (+ แดง / − น้ำเงิน) เชื่อมกันตลอดแนวยาว', 'วางไอซีหรือโมดูลคร่อมร่องกลาง ขาแต่ละข้างจะไม่ชนกัน', 'ลากอุปกรณ์มาวางให้ขาตรงรู ขาจะดูดเข้ารูเอง (รูเป็นสีเขียว)'] };
  I['iotf-breadboard'] = Object.assign({ specs: ['400 รู: 30 คอลัมน์ × 10 แถว + รางไฟ 2 คู่'] }, bb);
  I['iotf-breadboard-full'] = Object.assign({ specs: ['830 รู: 63 คอลัมน์ × 10 แถว + รางไฟ 2 คู่'] }, bb);
  I['iotf-breadboard-mini'] = Object.assign({ specs: ['170 รู: 17 คอลัมน์ × 10 แถว ไม่มีรางไฟ'] }, bb);

  /* ---------- motors ---------- */
  I.servo = { what: 'มอเตอร์หมุนไปที่มุมที่สั่งได้แม่นยำ 0–180° ใช้กับแขนกล ประตู กลไกต่าง ๆ', pins: { GND: 'กราวด์ (สายน้ำตาล/ดำ)', 'V+': 'ไฟ 5V (สายแดง) → ESP32 ขา VIN', PWM: 'สัญญาณมุม (สายส้ม/เหลือง) → ขา GPIO ที่ทำ PWM ได้' },
    specs: ['SG90: ไฟ 4.8–6V · แรงบิด ~1.8 kg·cm', 'สัญญาณ 50 Hz พัลส์ 0.5–2.5 ms'], tips: ['ESP32 ใช้ไลบรารี ESP32Servo · Uno ใช้ Servo', 'หลายตัวควรใช้ไฟเลี้ยงแยก'],
    block: 'มอเตอร์ → "หมุน Servo ไปที่มุม"', code: '#include <ESP32Servo.h>\nServo sv;\nvoid setup() { sv.attach(13); }\nvoid loop() {\n  sv.write(0);   delay(1000);\n  sv.write(180); delay(1000);\n}' };
  const dcm = { pins: { 'M+': 'ขั้ว + → OUT1 (หรือ OUT3) ของไดรเวอร์', 'M-': 'ขั้ว − → OUT2 (หรือ OUT4) ของไดรเวอร์' }, tips: ['ห้ามต่อขามอเตอร์เข้าขาบอร์ดตรง ๆ มอเตอร์กินกระแสเกิน ต้องผ่าน L298N / L9110S หรือทรานซิสเตอร์', 'สลับขั้วแล้วหมุนกลับทาง'] };
  I['iotf-dcmotor'] = Object.assign({ what: 'มอเตอร์ DC แบบมีเกียร์ (TT) ใช้กับล้อรถหุ่นยนต์', specs: ['ไฟ 3–6V · ~200 rpm ที่ 6V'] }, dcm);
  I['iotf-pump'] = Object.assign({ what: 'ปั๊มน้ำ DC ขนาดเล็ก ใช้ทำรดน้ำต้นไม้หรือสูบน้ำ', specs: ['ไฟ 3–5V · ~80–120 L/ชั่วโมง'], tips: dcm.tips.concat(['ห้ามเดินปั๊มตอนไม่มีน้ำ (บอร์ดจริง)']) }, { pins: dcm.pins });
  I['iotf-vibmotor'] = Object.assign({ what: 'มอเตอร์สั่นแบบในมือถือ ใช้แจ้งเตือนด้วยการสั่น', specs: ['ไฟ 3V · ~80 mA'] }, dcm);
  I['iotf-l298n'] = { what: 'ไดรเวอร์มอเตอร์คู่ ขับมอเตอร์ DC ได้ 2 ตัว (เดินหน้า/ถอย/ปรับความเร็ว) หรือสเต็ปเปอร์ 1 ตัว',
    pins: { OUT1: 'มอเตอร์ A ขั้ว +', OUT2: 'มอเตอร์ A ขั้ว −', OUT3: 'มอเตอร์ B ขั้ว +', OUT4: 'มอเตอร์ B ขั้ว −', '12V': 'ไฟเลี้ยงมอเตอร์ (5–12V)', '5V': 'ไฟ 5V', ENA: 'ความเร็วมอเตอร์ A → ขา PWM', IN1: 'ทิศมอเตอร์ A → ขา GPIO', IN2: 'ทิศมอเตอร์ A → ขา GPIO', IN3: 'ทิศมอเตอร์ B → ขา GPIO', IN4: 'ทิศมอเตอร์ B → ขา GPIO', ENB: 'ความเร็วมอเตอร์ B → ขา PWM' },
    specs: ['ไฟมอเตอร์ 5–35V · กระแส 2A ต่อช่อง', 'IN1 HIGH + IN2 LOW = เดินหน้า · กลับกัน = ถอย · เหมือนกัน = หยุด'], tips: ['GND ของ L298N ต้องต่อร่วมกับ GND ของบอร์ด', 'แรงดันตกคร่อมไดรเวอร์ ~2V มอเตอร์ 6V ควรป้อน ~8V'],
    block: 'มอเตอร์ → "มอเตอร์ DC"', code: 'pinMode(26, OUTPUT); pinMode(27, OUTPUT);\ndigitalWrite(26, HIGH); digitalWrite(27, LOW); // เดินหน้า\nanalogWrite(25, 200);                         // ความเร็ว (ENA)' };
  I['iotf-l9110s'] = { what: 'ไดรเวอร์มอเตอร์คู่ขนาดเล็ก ราคาถูก ขับมอเตอร์ DC เล็ก 2 ตัว', pins: { 'A-IA': 'มอเตอร์ A ขา 1 → ขา PWM', 'A-IB': 'มอเตอร์ A ขา 2 → ขา GPIO', 'B-IA': 'มอเตอร์ B ขา 1 → ขา PWM', 'B-IB': 'มอเตอร์ B ขา 2 → ขา GPIO', A1: 'มอเตอร์ A', A2: 'มอเตอร์ A', B1: 'มอเตอร์ B', B2: 'มอเตอร์ B' }, specs: ['ไฟ 2.5–12V · 800 mA ต่อช่อง'] };
  I['iotf-28byj48'] = { what: 'สเต็ปเปอร์มอเตอร์ 5V พร้อมบอร์ดขับ ULN2003 หมุนทีละสเต็ปได้แม่นยำ', pins: { IN1: 'คอยล์ 1 → ขา GPIO', IN2: 'คอยล์ 2 → ขา GPIO', IN3: 'คอยล์ 3 → ขา GPIO', IN4: 'คอยล์ 4 → ขา GPIO', '5V': 'ไฟ 5V' }, specs: ['2048 สเต็ปต่อรอบ (full-step) · ~15 rpm สูงสุด', 'ไลบรารี Stepper หรือ AccelStepper'], tips: ['Stepper ใช้ลำดับขา IN1, IN3, IN2, IN4'], block: 'มอเตอร์ → "สเต็ปเปอร์ 28BYJ-48"', code: '#include <Stepper.h>\nStepper st(2048, 19, 5, 18, 17); // IN1, IN3, IN2, IN4\nvoid setup() { st.setSpeed(10); }\nvoid loop() { st.step(2048); delay(500); }' };
  I['iotf-a4988'] = { what: 'ไดรเวอร์สเต็ปเปอร์ไบโพลาร์ (เช่น NEMA17) สั่งด้วยขา STEP และ DIR', pins: { STEP: 'พัลส์ 1 ครั้ง = 1 สเต็ป → ขา GPIO', DIR: 'ทิศทาง → ขา GPIO', EN: 'LOW = เปิดใช้ (ไม่ต่อก็ได้)', SLP: 'ต่อกับ RST', RST: 'ต่อกับ SLP', VMOT: 'ไฟมอเตอร์ 8–35V', '1A': 'คอยล์ A', '1B': 'คอยล์ A', '2A': 'คอยล์ B', '2B': 'คอยล์ B', MS1: 'เลือก microstep (ไม่ต่อ = full step)' }, specs: ['8–35V · 1–2A ต่อคอยล์', 'microstep สูงสุด 1/16'], tips: ['ปรับกระแสด้วยวอลุ่มบนโมดูลก่อนใช้งานจริง'] };
  I['stepper-motor'] = { what: 'สเต็ปเปอร์ไบโพลาร์ 4 สาย (2 คอยล์) ต้องใช้ไดรเวอร์เช่น A4988 หรือ L298N', pins: { 'A+': 'คอยล์ A', 'A-': 'คอยล์ A', 'B+': 'คอยล์ B', 'B-': 'คอยล์ B' }, specs: ['200 สเต็ปต่อรอบ (1.8°)'] };
  I['biaxial-stepper'] = { what: 'สเต็ปเปอร์สองแกนซ้อนกัน (เช่น เข็มนาฬิกา) ควบคุมแต่ละแกนแยกกัน' };

  /* ---------- modules ---------- */
  I['iotf-relay4'] = { what: 'สวิตช์ไฟฟ้า 4 ช่อง ใช้บอร์ดสั่งเปิด-ปิดไฟบ้านหรืออุปกรณ์ไฟแรงสูง', pins: { IN1: 'สั่งช่อง 1–4 (IN1–IN4) → ขา GPIO', VCC: 'ไฟ 5V' }, specs: ['คอยล์ 5V · หน้าสัมผัส 10A 250VAC / 30VDC', 'โมดูลส่วนใหญ่ Active LOW: LOW = รีเลย์ทำงาน'], tips: ['งานไฟบ้าน 220V อันตราย ต้องมีผู้ใหญ่ดูแล'], block: 'เอาต์พุต → "รีเลย์"' };
  I['ks2e-m-dc5'] = { what: 'รีเลย์ 2 หน้าสัมผัส คอยล์ 5V', pins: { COIL1: 'คอยล์ + → ขา GPIO ผ่านทรานซิสเตอร์', COIL2: 'คอยล์ − → GND', P1: 'ขาร่วมชุด 1', NO1: 'ปกติเปิด (ต่อเมื่อรีเลย์ทำงาน)', NC1: 'ปกติปิด (ตัดเมื่อรีเลย์ทำงาน)' }, tips: ['ต้องมีไดโอดกันไฟย้อนคร่อมคอยล์ (บอร์ดจริง)'] };
  I.resistor = { what: 'ตัวต้านทาน จำกัดกระแสไฟ ใช้กับ LED แบ่งแรงดัน หรือ pull-up/pull-down ไม่มีขั้ว ต่อกลับด้านได้', pins: { 1: 'ขาข้างหนึ่ง', 2: 'ขาอีกข้าง' }, specs: ['ค่าที่ใช้บ่อย: 220 Ω (LED), 1 kΩ, 4.7 kΩ (1-Wire/I2C), 10 kΩ (pull-up)', 'แถบสี: ดำ0 น้ำตาล1 แดง2 ส้ม3 เหลือง4 เขียว5 น้ำเงิน6 ม่วง7 เทา8 ขาว9'], tips: ['LED: R = (ไฟเลี้ยง − 2V) ÷ 0.02 A เช่น 5V → 150–220 Ω', 'เปลี่ยนค่าได้ในแผงอุปกรณ์'] };
  I.hx711 = { what: 'ขยายสัญญาณจาก Load Cell แล้วแปลงเป็นดิจิทัล 24 บิต ใช้ทำตาชั่ง', pins: { DT: 'ข้อมูล → ขา GPIO', SCK: 'นาฬิกา → ขา GPIO' }, specs: ['ADC 24 บิต · ไฟ 2.6–5.5V · ไลบรารี HX711'], tips: ['ต้องคาลิเบรตด้วยน้ำหนักที่รู้ค่า แล้วตั้ง set_scale()'] };
  I['iotf-rc522'] = { what: 'อ่าน/เขียนบัตร RFID 13.56 MHz (บัตร MIFARE, พวงกุญแจ) ใช้ทำระบบเข้าประตู', pins: { SDA: 'SPI เลือกชิป (SS) → ESP32 D5 · Uno 10', SCK: 'SPI นาฬิกา → ESP32 D18 · Uno 13', MOSI: 'SPI → ESP32 D23 · Uno 11', MISO: 'SPI → ESP32 D19 · Uno 12', IRQ: 'ไม่ต้องต่อ', RST: 'รีเซ็ต → ขา GPIO', '3.3V': 'ไฟ 3.3V เท่านั้น (ห้าม 5V)' }, specs: ['ระยะอ่าน ~3 cm · ไลบรารี MFRC522'], tips: ['ตั้ง UID บัตรในแผงอุปกรณ์ตอนจำลองได้'] };
  I['iotf-neo6m'] = { what: 'รับสัญญาณ GPS บอกพิกัด เวลา ความเร็ว ส่งข้อมูล NMEA ผ่าน UART', pins: { TX: 'ส่งข้อมูล → ขา RX ของบอร์ด (ESP32 RX2/D16)', RX: 'รับคำสั่ง → ขา TX ของบอร์ด (ไม่ต่อก็ได้)' }, specs: ['ไฟ 3.3–5V · 9600 baud · แม่น ~2.5 m', 'ไลบรารี TinyGPSPlus'], tips: ['บอร์ดจริงต้องอยู่กลางแจ้ง ครั้งแรกอาจรอหลายนาทีกว่าจะจับดาวเทียมได้'] };
  I['iotf-sx1278'] = { what: 'วิทยุ LoRa ส่งข้อมูลไกลหลายกิโลเมตร กินไฟน้อย', pins: { NSS: 'SPI เลือกชิป → ESP32 D5', SCK: 'SPI → ESP32 D18', MOSI: 'SPI → ESP32 D23', MISO: 'SPI → ESP32 D19', RST: 'รีเซ็ต → ESP32 D14', DIO0: 'อินเตอร์รัปต์ → ESP32 D2', '3.3V': 'ไฟ 3.3V เท่านั้น' }, specs: ['433 MHz (ไทยใช้ 433 หรือ 920–925 MHz)', 'ระยะ 2–10 km ที่โล่ง · ไลบรารี LoRa (Sandeep Mistry)'], tips: ['ต้องต่อเสาอากาศก่อนส่ง (บอร์ดจริง)'] };
  I.ds1307 = { what: 'นาฬิกาเวลาจริง (RTC) นับเวลาต่อแม้ปิดไฟ ด้วยถ่านกระดุม', pins: { SDA: 'I2C ข้อมูล → ESP32 D21 · Uno A4', SCL: 'I2C นาฬิกา → ESP32 D22 · Uno A5', SQW: 'สัญญาณนาฬิกาออก (ไม่ต่อก็ได้)' }, specs: ['I2C แอดเดรส 0x68 · ไลบรารี RTClib'], tips: ['ESP32 ที่ต่อ WiFi ดึงเวลาจากเน็ต (NTP) แทนได้'] };
  I['microsd-card'] = { what: 'ช่องใส่ microSD เก็บข้อมูลลงไฟล์ เช่น บันทึกค่าเซ็นเซอร์ (data logger)', pins: { CS: 'SPI เลือกชิป → ESP32 D5 · Uno 10', DI: 'SPI MOSI → ESP32 D23 · Uno 11', DO: 'SPI MISO → ESP32 D19 · Uno 12', SCK: 'SPI นาฬิกา → ESP32 D18 · Uno 13', CD: 'ตรวจว่ามีการ์ด (ไม่ต่อก็ได้)' }, specs: ['FAT32 · ไลบรารี SD'], tips: ['ดูไฟล์ที่เขียนได้ในแท็บ "ไฟล์ใน SD card" ด้านล่าง'], code: '#include <SD.h>\nvoid setup() {\n  SD.begin(5);\n  File f = SD.open("/log.txt", FILE_APPEND);\n  f.println("hello");\n  f.close();\n}\nvoid loop() {}' };

  const esc = (x) => String(x ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  // the "วิธีใช้" dialog for a part on the stage
  function showInfo(p) {
    const ed = IOTF.editor, d = IOTF.PARTS[p.type], inf = I[p.type] || {}, m = document.getElementById('modal'), dlg = document.getElementById('dialog');
    const pinText = IOTF.partInfo.pinText;
    let h = `<h2>${esc(d.name)}</h2><div class="muted small">${esc(d.cat)}${d.level === 'basic' ? ' · ใช้ได้ทั้ง Basic และ Advanced' : ' · โหมด Advanced'}</div>`;
    h += `<p>${esc(inf.what || 'อุปกรณ์สำหรับต่อกับบอร์ด ดูขาแต่ละขาด้านล่าง')}</p>`;
    if (d.kind !== 'board' && d.kind !== 'breadboard') {
      const nets = ed.nets(), info = ed.els[p.id] ? ed.els[p.id].el.pinInfo || [] : [];
      const rows = info.filter((q) => !/\.\d+$/.test(q.name) || !info.some((o) => o.name === q.name.replace(/\.\d+$/, ''))).map((q) => {
        const n = nets.netOf(p.id, q.name), g = n == null ? [] : nets.boardPinsOn(n);
        const now = g.length ? g.map((x) => x.pin.replace(/\.\d+$/, '')).join(', ') : n != null && nets.hasGnd(n) ? 'GND' : n != null && nets.hasVcc(n) ? 'ไฟเลี้ยง' : '<span class="muted">ยังไม่ต่อ</span>';
        return `<tr><td class="mono"><b>${esc(q.name)}</b></td><td>${esc(pinText(p.type, q.name) || '—')}</td><td>${now}</td></tr>`;
      });
      if (rows.length) h += `<h4>ขาแต่ละขา</h4><div class="itable"><table><thead><tr><th>ขา</th><th>ทำหน้าที่ / ต่อที่</th><th>ตอนนี้ต่อกับ</th></tr></thead><tbody>${rows.join('')}</tbody></table></div>`;
    }
    if (inf.specs && inf.specs.length) h += `<h4>สเปค</h4><ul>${inf.specs.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`;
    if (inf.tips && inf.tips.length) h += `<h4>วิธีใช้และข้อควรระวัง</h4><ul>${inf.tips.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`;
    if (inf.block) h += `<h4>บล็อกในโหมด Basic</h4><p class="small">${esc(inf.block)}</p>`;
    if (inf.code) h += `<h4>โค้ดตัวอย่าง (C++)</h4><pre class="icode mono">${esc(inf.code)}</pre>`;
    h += `<div class="foot">${inf.code ? '<button class="btn" id="infoCopy">คัดลอกโค้ด</button>' : ''}<button class="btn pri" id="infoClose">ปิด</button></div>`;
    dlg.innerHTML = h; dlg.classList.add('wide'); m.hidden = false;
    const close = () => { m.hidden = true; dlg.classList.remove('wide'); };
    document.getElementById('infoClose').onclick = close;
    const cp = document.getElementById('infoCopy');
    if (cp) cp.onclick = () => { navigator.clipboard.writeText(inf.code).then(() => { cp.textContent = 'คัดลอกแล้ว ✓'; }, () => { cp.textContent = 'คัดลอกไม่ได้'; }); };
  }
  IOTF.editor.showInfo = showInfo;
  IOTF.partInfo = { get: (type) => I[type] || null, pinText: (type, name) => {
    const d = I[type], base = String(name).replace(/\.\d+$/, '');
    return (d && d.pins && (d.pins[name] || d.pins[base])) || PIN[name] || PIN[base] || '';
  } };
})();
