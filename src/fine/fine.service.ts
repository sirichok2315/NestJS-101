import { Injectable, BadRequestException } from '@nestjs/common';

@Injectable()
export class FineService {
    calculate(daysStr: string, type: string) {
        // 1. ตรวจสอบจำนวนวัน: ต้องระบุมา และเป็นจำนวนเต็มตั้งแต่ 0 ขึ้นไป
        if (daysStr === undefined || daysStr === '') {
            throw new BadRequestException('กรุณาระบุจำนวนวัน (days)');
        }

        const days = Number(daysStr);
        if (!Number.isInteger(days) || days < 0) {
            throw new BadRequestException('จำนวนวันต้องเป็นจำนวนเต็มตั้งแต่ 0 ขึ้นไป');
        }

        // 2. ตรวจสอบประเภทและกำหนดอัตราค่าปรับต่อวัน
        const rates: Record<string, number> = {
            general: 5,
            reserve: 20,
            reference: 50,
        };

        if (!type || !(type in rates)) {
            throw new BadRequestException(
                'ประเภทไม่ถูกต้อง (รองรับเฉพาะ general, reserve, reference)',
            );
        }

        // 3. ผ่อนผัน 3 วันแรก วันที่เกินจากนั้นคือวันที่ต้องคิดค่าปรับ
        const chargeableDays = Math.max(0, days - 3);
        const rate = rates[type];

        // 4. คำนวณยอดรวม และจำกัดเพดานสูงสุดไม่เกิน 500 บาทต่อรายการ
        const rawTotal = chargeableDays * rate;
        const total = Math.min(rawTotal, 500);

        return {
            days,
            type,
            chargeableDays,
            rate,
            total,
        };
    }
}
