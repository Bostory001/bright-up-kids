// ย่อรูปในเครื่องก่อนส่ง (ด้านยาว ≤ 1000px, JPEG) ให้เล็กพอเก็บในฐานข้อมูล · วาดใหม่ลง canvas จึงตัดพิกัด GPS ในรูปทิ้งด้วย
export async function shrinkImage(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1000 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.7);
}
