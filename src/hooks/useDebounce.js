import { useState, useEffect } from "react";

/**
 * Custom hook để debounce một value
 * @param {*} value - Giá trị cần debounce
 * @param {number} delay - Thời gian delay (ms), mặc định 300ms
 * @returns {*} Giá trị sau khi debounce
 */
export const useDebounce = (value, delay = 300) => {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    // Đặt timer để cập nhật giá trị sau delay
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    // Cleanup: xóa timer nếu value thay đổi trước khi delay kết thúc
    return () => clearTimeout(handler);
  }, [value, delay]);

  return debouncedValue;
};
