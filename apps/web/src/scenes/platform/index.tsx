import type { ComponentType } from "react";
import { AgentsScene, ContractScene, InvoiceScene, RadarScene } from "./ai";
import { AlarmScene, CapacityScene, MaintenanceScene, MorningScene, ShiftScene } from "./factory";
import { MarginScene, PayablesScene, PurchasingScene, ReceivablesScene, SavingsScene } from "./finance";
import { EnergyScene, ParticleScene, VisionScene } from "./safety";
import type { PlatformSceneProps } from "./parts";
import type { ModuleId } from "./text";

const scenes: Record<ModuleId, ComponentType<PlatformSceneProps>> = {
  alarm: AlarmScene,
  maintenance: MaintenanceScene,
  shift: ShiftScene,
  morning: MorningScene,
  capacity: CapacityScene,
  margin: MarginScene,
  receivables: ReceivablesScene,
  payables: PayablesScene,
  savings: SavingsScene,
  purchasing: PurchasingScene,
  contract: ContractScene,
  agents: AgentsScene,
  invoice: InvoiceScene,
  radar: RadarScene,
  vision: VisionScene,
  particles: ParticleScene,
  energy: EnergyScene,
};

export default function PlatformScene({ id, ...props }: PlatformSceneProps & { id: ModuleId }) {
  const Scene = scenes[id];
  return <Scene {...props} />;
}
