import type { ChecklistState } from "@/lib/handover/checklist";

export type HandoverProtocolStatus =
  | "draft_handover"
  | "handover_signed"
  | "draft_return"
  | "completed";

export type HandoverDepositStatus = "offen" | "zurueckueberwiesen";

export type HandoverPhase = "handover" | "return";

export type HandoverSketchView = "front_left" | "rear_right";

export type HandoverIssueType =
  | "beschaedigung"
  | "fehlteil"
  | "mehr_km"
  | "service";

export type HandoverProtocol = {
  id: string;
  booking_id: string;
  vehicle_id: string;
  status: HandoverProtocolStatus;
  checklist: ChecklistState;
  handover_at: string | null;
  return_at: string | null;
  handover_inspector: string | null;
  return_inspector: string | null;
  handover_odometer: number | null;
  return_odometer: number | null;
  handover_km_free_until: number | null;
  return_km_free_until: number | null;
  handover_fuel: string | null;
  return_fuel: string | null;
  handover_blue: string | null;
  return_blue: string | null;
  handover_gas_bottles: number | null;
  return_gas_bottles: number | null;
  handover_bike_rails: number | null;
  return_bike_rails: number | null;
  handover_chairs: number | null;
  return_chairs: number | null;
  return_due_date: string | null;
  return_due_time: string | null;
  deposit_account_holder: string | null;
  deposit_iban: string | null;
  deposit_amount_eur: number | null;
  deposit_status: HandoverDepositStatus;
  deposit_refunded_at: string | null;
  handover_signature_url: string | null;
  return_signature_url: string | null;
  handover_signed_at: string | null;
  return_signed_at: string | null;
  created_at: string;
  updated_at: string;
};

export type HandoverMarkerPhoto = {
  id: string;
  marker_id: string;
  photo_url: string;
  created_at: string;
};

export type HandoverMarker = {
  id: string;
  protocol_id: string;
  phase: HandoverPhase;
  marker_no: number;
  sketch_view: HandoverSketchView;
  x_pct: number;
  y_pct: number;
  note: string;
  issue_type: HandoverIssueType | null;
  is_readonly: boolean;
  source_marker_id: string | null;
  damage_report_id: string | null;
  created_at: string;
  photos: HandoverMarkerPhoto[];
};

export type HandoverProtocolBundle = {
  protocol: HandoverProtocol;
  markers: HandoverMarker[];
};
