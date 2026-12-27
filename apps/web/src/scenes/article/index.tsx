import type { ArticleSceneName } from "../../data/articles";
import type { Lang } from "../text";
import { GatewayCover, HubCover } from "./covers";
import { HealthCover, Strategies, ThresholdTrial } from "./maintenance";
import { PayloadFormats, ProtocolsCover, ReaderCount } from "./mqttOpcUa";
import { OeeCalculator, OeeCover, SameOee } from "./oee";
import { ConnectionMethods, ProtectedPlc, ValueStory } from "./oldPlc";
import { AllowedLinks, Spread, ZonesCover } from "./otNetwork";
import { ConnectionCount, TemperatureStory } from "./unifiedNamespace";

const scenes = {
  gateway: GatewayCover,
  hub: HubCover,
  oee: OeeCover,
  zones: ZonesCover,
  health: HealthCover,
  protocols: ProtocolsCover,
  methods: ConnectionMethods,
  value: ValueStory,
  network: ProtectedPlc,
  temperature: TemperatureStory,
  connections: ConnectionCount,
  lines: SameOee,
  calculator: OeeCalculator,
  spread: Spread,
  links: AllowedLinks,
  strategies: Strategies,
  threshold: ThresholdTrial,
  payload: PayloadFormats,
  readers: ReaderCount,
} satisfies Record<ArticleSceneName, unknown>;

/** The moving pictures of the articles. `isSmall`: a cover on a card, without words */
export default function ArticleScene({ name, lang, playing, isSmall }: { name: ArticleSceneName; lang: Lang; playing: boolean; isSmall?: boolean }) {
  const Scene = scenes[name];
  return <Scene lang={lang} playing={playing} isSmall={isSmall} />;
}
