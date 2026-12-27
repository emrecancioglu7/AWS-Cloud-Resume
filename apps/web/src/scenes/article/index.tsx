import type { ArticleSceneName } from "../../data/articles";
import { GatewayCover, HubCover } from "./covers";
import { ConnectionMethods, ProtectedPlc, ValueStory } from "./oldPlc";
import { ConnectionCount, TemperatureStory } from "./unifiedNamespace";

const scenes = {
  gateway: GatewayCover,
  hub: HubCover,
  methods: ConnectionMethods,
  value: ValueStory,
  network: ProtectedPlc,
  temperature: TemperatureStory,
  connections: ConnectionCount,
} satisfies Record<ArticleSceneName, unknown>;

/** The moving pictures of the articles, in Turkish like the articles. `isSmall`: a cover on a card, without words */
export default function ArticleScene({ name, playing, isSmall }: { name: ArticleSceneName; playing: boolean; isSmall?: boolean }) {
  const Scene = scenes[name];
  return <Scene playing={playing} isSmall={isSmall} />;
}
