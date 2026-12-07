// 모바일 HTTP 환경에서도 사용 가능한 고유 ID 생성
export function createId() {
  return Array.from(crypto.getRandomValues(new Uint32Array(4)), (part) =>
    part.toString(16).padStart(8, "0"),
  ).join("");
}
