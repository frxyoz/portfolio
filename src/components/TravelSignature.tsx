import { signaturePath } from "@/data/signature";

export default function TravelSignature() {
  return (
    <div className="travel-signature" aria-label="Olric Zeng’s signature">
      <svg viewBox="0 65 842 465" aria-hidden="true">
        <path d={signaturePath} fill="currentColor" />
      </svg>
    </div>
  );
}
