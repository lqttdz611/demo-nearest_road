const express = require("express");
const axios = require("axios");
const cors = require("cors");

const app = express();
app.use(cors()); // Cho phép Frontend gọi API

// API tính tiền và tìm đường
app.get("/api/route", async (req, res) => {
  const { startLon, startLat, endLon, endLat } = req.query;

  // Gọi OSRM Server đang chạy qua Docker ở port 5000
  // Dùng geometries=geojson để Frontend Web dễ vẽ nhất
  const osrmUrl = `http://localhost:5000/route/v1/driving/${startLon},${startLat};${endLon},${endLat}`;

  try {
    const response = await axios.get(osrmUrl, {
      params: {
        overview: "full",
        geometries: "geojson",
        // Yêu cầu OSRM trả về tối đa 3 lộ trình thay thế
        alternatives: 3,
      },
    });

    if (response.data.code !== "Ok" || !response.data.routes.length) {
      return res.status(404).json({ error: "Không tìm thấy đường đi" });
    }

    // Chuyển toàn bộ các route thành dạng đơn giản cho Frontend
    const routes = response.data.routes.map((route) => {
      const distanceKm = Number((route.distance / 1000).toFixed(2));

      // Logic tính tiền: 15k cho 2km đầu, 5k cho mỗi km tiếp theo
      let shippingFee = 15000;
      if (distanceKm > 2) {
        shippingFee += Math.ceil(distanceKm - 2) * 5000;
      }

      return {
        distanceKm,
        durationMins: Math.ceil(route.duration / 60),
        shippingFee,
        routeGeometry: route.geometry, // Trả thẳng object GeoJSON
      };
    });

    // Trả nhiều lộ trình cho Frontend (mảng routes)
    res.json({
      routes,
    });
  } catch (error) {
    console.error("Lỗi gọi OSRM:", error.message);
    res.status(500).json({ error: "Lỗi server nội bộ" });
  }
});

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Backend API đang chạy tại http://localhost:${PORT}`);
});
