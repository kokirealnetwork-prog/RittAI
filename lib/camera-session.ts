let stream: MediaStream | null = null;
const listeners = new Set<() => void>();

function emit() {
  for (const listener of listeners) listener();
}

export function subscribeCamera(onChange: () => void) {
  listeners.add(onChange);
  return () => {
    listeners.delete(onChange);
  };
}

export function getCameraStream() {
  return stream;
}

export async function startCameraSession() {
  if (stream?.active) return stream;
  stopCameraSession();
  stream = await navigator.mediaDevices.getUserMedia({
    audio: false,
    video: {
      facingMode: { ideal: "environment" },
      width: { ideal: 1920 },
      height: { ideal: 1080 },
    },
  });
  emit();
  return stream;
}

export function stopCameraSession() {
  if (!stream) return;
  for (const track of stream.getTracks()) track.stop();
  stream = null;
  emit();
}
