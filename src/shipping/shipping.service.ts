import { Injectable, BadRequestException } from '@nestjs/common';

@Injectable()
export class ShippingService {calculate(weightStr: string, zone: string) {
    // 1. ตรวจสอบค่า weight ต้องระบุมา และเป็นจำนวนจริงมากกว่า 0
    if (!weightStr) {
      throw new BadRequestException('กรุณาระบุน้ำหนัก (weight)');
    }

    const weight = Number(weightStr);
    if (isNaN(weight) || weight <= 0) {
      throw new BadRequestException('น้ำหนักต้องเป็นตัวเลขที่มากกว่า 0');
    }

    // 2. ตรวจสอบค่า zone และกำหนดค่าบริการตามพื้นที่
    const zoneRates: Record<string, number> = {
      bangkok: 0,
      north: 10,
      south: 25,
    };

    if (!zone || !(zone in zoneRates)) {
      throw new BadRequestException(
        'เขตพื้นที่ไม่ถูกต้อง (รองรับเฉพาะ bangkok, north, south)',
      );
    }

    // 3. คำนวณค่าบริการพื้นฐาน (baseFee)
    // 1 กก. แรก 50 บาท ส่วนที่เกินคิด กก. ละ 18 บาท (ปัดเศษขึ้น)
    let baseFee = 50;
    if (weight > 1) {
      const extraWeight = Math.ceil(weight - 1);
      baseFee += extraWeight * 18;
    }

    const zoneFee = zoneRates[zone];
    const total = baseFee + zoneFee;

    // 4. ส่งคืนผลลัพธ์ตามรูปแบบ JSON ที่โจทย์กำหนด
    return {
      weight,
      zone,
      baseFee,
      zoneFee,
      total,
    };
  }
}
