import { DeliveryPoint } from "../types/delivery";

// Dữ liệu mẫu các điểm giao hàng tại Hà Đông, Hà Nội
export const DELIVERY_POINTS: DeliveryPoint[] = [
  {
    id: "1",
    title: "Điểm giao 1 - AEON Mall Hà Đông",
    description: "Giao hàng tại AEON Mall Hà Đông",
    coordinate: {
      latitude: 20.9813,
      longitude: 105.7774,
    },
    address: "Số 27 Cổ Linh, Phường Dương Nội, Quận Hà Đông, Hà Nội",
  },
  {
    id: "2",
    title: "Điểm giao 2 - Bến xe Hà Đông",
    description: "Giao hàng tại Bến xe Hà Đông",
    coordinate: {
      latitude: 20.9678,
      longitude: 105.7815,
    },
    address: "Phường Quang Trung, Quận Hà Đông, Hà Nội",
  },
  {
    id: "3",
    title: "Điểm giao 3 - Chùa Hà",
    description: "Giao hàng tại khu vực Chùa Hà",
    coordinate: {
      latitude: 20.9545,
      longitude: 105.7701,
    },
    address: "Phường Hà Cầu, Quận Hà Đông, Hà Nội",
  },
  {
    id: "4",
    title: "Điểm giao 4 - BigC Hà Đông",
    description: "Giao hàng tại Siêu thị BigC Hà Đông",
    coordinate: {
      latitude: 20.9702,
      longitude: 105.7691,
    },
    address: "Đường Tô Hiệu, Phường Hà Cầu, Quận Hà Đông, Hà Nội",
  },
  {
    id: "5",
    title: "Điểm giao 5 - La Khê",
    description: "Giao hàng tại khu vực La Khê",
    coordinate: {
      latitude: 20.962,
      longitude: 105.759,
    },
    address: "Phường La Khê, Quận Hà Đông, Hà Nội",
  },
];
