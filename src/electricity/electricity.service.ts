import { Injectable, BadRequestException } from '@nestjs/common';

@Injectable()
export class ElectricityService {
    calculate(unitsStr: string, type: string) {
        // 1. ตรวจสอบจำนวนหน่วย: ต้องระบุมา และเป็นจำนวนเต็มตั้งแต่ 0 ขึ้นไป
        if (unitsStr === undefined || unitsStr === '') {
            throw new BadRequestException('กรุณาระบุจำนวนหน่วย (units)');
        }

        const units = Number(unitsStr);
        if (!Number.isInteger(units) || units < 0) {
            throw new BadRequestException('จำนวนหน่วยต้องเป็นจำนวนเต็มตั้งแต่ 0 ขึ้นไป');
        }

        // 2. ตรวจสอบประเภทและกำหนดค่าบริการรายเดือน
        const serviceCharges: Record<string, number> = {
            residential: 40,
            business: 90,
        };

        if (!type || !(type in serviceCharges)) {
            throw new BadRequestException(
                'ประเภทไม่ถูกต้อง (รองรับเฉพาะ residential, business)',
            );
        }

        // 3. คำนวณค่าพลังงานแบบขั้นบันได: 150 หน่วยแรก หน่วยละ 3 บาท ส่วนที่เกิน 150 หน่วย คิดหน่วยละ 4 บาท
        const firstTierUnits = Math.min(units, 150);
        const excessUnits = Math.max(0, units - 150);
        const energyCharge = firstTierUnits * 3 + excessUnits * 4;

        // 4. รวมค่าบริการรายเดือนและยอดรวมทั้งหมด
        const serviceCharge = serviceCharges[type];
        const total = energyCharge + serviceCharge;

        return {
            units,
            type,
            energyCharge,
            serviceCharge,
            total,
        };
    }
}
