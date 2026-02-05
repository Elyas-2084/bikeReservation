const express = require('express');
const app = express();

app.use(express.json());

const PORT = 3000;

// -------------------- داده‌ها --------------------
const bikes = [
    { id: 1, isAvailable: true },
    { id: 2, isAvailable: true },
    { id: 3, isAvailable: true },
    { id: 4, isAvailable: true },
    { id: 5, isAvailable: true },
    { id: 6, isAvailable: true },
    { id: 7, isAvailable: true },
    { id: 8, isAvailable: true },
    { id: 9, isAvailable: true },
    { id: 10, isAvailable: true }
];

const activeRents = [];

// -------------------- توابع کمکی --------------------
function generateDeliveryCode() {
    return Math.random().toString(36).substring(2, 8).toUpperCase();
}

// -------------------- API رزرو دوچرخه --------------------
app.post('/rent', (req, res) => {
    const { nationalCode } = req.body;

    if (!nationalCode) {
        return res.status(400).json({
            message: 'کد ملی الزامی است'
        });
    }

    const hasBike = activeRents.find((r) => {
        return r.nationalCode == nationalCode
    })

    if (hasBike) {
        return res.status(400).json({
            message: 'این کد ملی قبلاً دوچرخه گرفته است'
        });
    }

    const bike = bikes.find((b) => {
        return b.isAvailable
    })

    if (!bike) {
        return res.status(400).json({
            message: 'در حال حاضر دوچرخه‌ای موجود نیست'
        });
    }

    bike.isAvailable = false;

    const deliveryCode = generateDeliveryCode();

    activeRents.push({
        nationalCode,
        bikeId: bike.id,
        deliveryCode,
        startTime: Date.now()
    });

    res.json({
        message: 'دوچرخه با موفقیت تحویل داده شد',
        bikeId: bike.id,
        deliveryCode
    });
});

// -------------------- API برگشت دوچرخه --------------------
app.post('/return', (req, res) => {
    const { deliveryCode } = req.body;

    const rentIndex = activeRents.findIndex(
        r => r.deliveryCode === deliveryCode
    );

    if (rentIndex === -1) {
        return res.status(400).json({
            message: 'کد تحویل نامعتبر است'
        });
    }

    const rent = activeRents[rentIndex];

    const endTime = Date.now();
    const diffMs = endTime - rent.startTime;
    const hours = Math.ceil(diffMs / (1000 * 60 * 60));

    const pricePerHour = 10000;
    const totalCost = hours * pricePerHour;

    const bike = bikes.find((b) => {
        return b.id === rent.bikeId
    })

    bike.isAvailable = true;

    activeRents.splice(rentIndex, 1);

    res.json({
        message: 'دوچرخه با موفقیت تحویل گرفته شد',
        hours,
        totalCost
    });
});

// -------------------- اجرای سرور --------------------
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
