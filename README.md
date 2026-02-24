## Demo Delivery Map

Ứng dụng demo minh họa việc tính lộ trình giao hàng và phí ship dựa trên OpenStreetMap + OSRM.

### 1. Tính năng chính

- **Tự động định vị người dùng** trên bản đồ (nếu trình duyệt cho phép).
- **Tìm địa chỉ bằng gợi ý (autocomplete)** cho điểm lấy hàng và giao hàng.
- Chọn điểm trực tiếp trên **bản đồ bằng click** (tự động reverse geocode để lấy địa chỉ).
- Backend Node.js gọi **OSRM** để:
  - Tính **1–3 lộ trình** (route) giữa 2 điểm.
  - Tính **phí ship** dựa trên khoảng cách:
    - 15.000đ cho 2km đầu.
    - 5.000đ cho mỗi km tiếp theo (làm tròn lên).
- Frontend vẽ **nhiều lộ trình khác màu** và cho phép **chọn lộ trình** phù hợp cho shipper.

### 2. Kiến trúc

- `server.js`: Backend Express:
  - Endpoint `GET /api/route` nhận `startLon`, `startLat`, `endLon`, `endLat`.
  - Gọi OSRM tại `http://localhost:5000/route/v1/driving/...` với:
    - `overview=full`
    - `geometries=geojson`
    - `alternatives=3` (tối đa 3 lộ trình, thực tế OSRM có thể trả ít hơn nếu không có route thay thế đủ khác biệt).
  - Trả về:
    - `routes`: mảng các lộ trình gồm `distanceKm`, `durationMins`, `shippingFee`, `routeGeometry`.

- `index.html`: Frontend Leaflet:
  - Hiển thị bản đồ OSM, cờ xanh (pickup), đỏ (dropoff), xanh dương (vị trí người dùng).
  - Gọi Nominatim để search / reverse geocode địa chỉ.
  - Gọi backend `/api/route`, vẽ nhiều tuyến và render danh sách để người dùng click chọn lộ trình.

### 3. Chuẩn bị môi trường

Yêu cầu:

- Node.js (v18+ khuyến nghị).
- Docker (hoặc OSRM server đã chạy sẵn trên `localhost:5000`).

### 4. Cài đặt & chạy backend

Trong thư mục `demo-map`:

```bash
npm install
```

Khởi động backend:

```bash
node server.js
```

Hoặc thêm script sau vào `package.json` rồi dùng:

```json
"scripts": {
  "start": "node server.js"
}
```

```bash
npm start
```

Backend sẽ chạy tại `http://localhost:3000`.

### 5. Chạy OSRM bằng Docker (ví dụ)

Ví dụ với dữ liệu Việt Nam (cần tải file `.osm.pbf` tương ứng trước, đường dẫn tùy bạn):

```bash
docker run -t -i -p 5000:5000 \
  -v /path/to/osrm-data:/data \
  osrm/osrm-backend osrm-routed \
  --algorithm ch /data/vietnam-latest.osrm
```

Sau khi container chạy thành công, OSRM sẽ phục vụ tại `http://localhost:5000`.

### 6. Chạy frontend

Frontend là file tĩnh `index.html`. Có thể mở bằng:

- Extension **Live Server** (VS Code).
- Hoặc một static server đơn giản, ví dụ:

```bash
npx serve .
```

Rồi mở trình duyệt truy cập địa chỉ server (thường là `http://localhost:3000` hoặc `http://localhost:4173` tùy tool).  
Nếu dùng `serve` trên port trùng với backend, hãy đổi port backend hoặc port static server để tránh xung đột.

### 7. Lưu ý

- Trình duyệt sẽ hỏi quyền truy cập vị trí, nếu từ chối thì app vẫn chạy nhưng không ưu tiên tìm kiếm quanh vị trí hiện tại.
- Tham số `alternatives=3` trong OSRM chỉ là **số lượng tối đa**; số lộ trình trả về thực tế có thể là 1 hoặc 2.
- Đây là demo phục vụ mục đích học tập / trình diễn, chưa xử lý đầy đủ các case sản xuất (auth, logging, rate limit, retry, v.v.).

