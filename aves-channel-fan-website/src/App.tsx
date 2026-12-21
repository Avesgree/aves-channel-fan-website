import { useCallback, useMemo, useState } from "react";
import { AchProvider, ActionsContext, useAch } from "./ctx";
import type { CatId, Video } from "./data/videos";
import { Dock, TopBar, goto } from "./components/Nav";
import { Hero, Latest } from "./components/Hero";
import { Stats } from "./components/Stats";
import { Rubrics } from "./components/Rubrics";
import { SeriesSection, SeriesSheet } from "./components/SeriesSection";
import { Theories } from "./components/Theories";
import { Library } from "./components/Library";
import { Timeline } from "./components/Timeline";
import { Crew, Footer, LinksSection } from "./components/Extras";
import { VideoModal } from "./components/VideoModal";

function Site() {
  const { unlock } = useAch();
  const [video, setVideo] = useState<Video | null>(null);
  const [seriesId, setSeriesId] = useState<string | null>(null);
  const [rubric, setRubric] = useState<CatId | null>(null);
  const [theoryReq, setTheoryReq] = useState<{ id: string; nonce: number } | null>(null);

  const openVideo = useCallback(
    (v: Video) => {
      setVideo(v);
      unlock("watch");
    },
    [unlock],
  );

  const actions = useMemo(
    () => ({
      openVideo,
      openSeries: (id: string) => setSeriesId(id),
      filterRubric: (c: CatId | null) => {
        setRubric(c);
        window.setTimeout(() => goto("videos"), 60);
      },
      gotoTheory: (id: string) => setTheoryReq({ id, nonce: Date.now() }),
    }),
    [openVideo],
  );

  return (
    <ActionsContext.Provider value={actions}>
      <TopBar />
      <main>
        <Hero />
        <Latest />
        <Stats />
        <Rubrics />
        <SeriesSection />
        <Theories request={theoryReq} />
        <Library rubric={rubric} setRubric={setRubric} />
        <Timeline />
        <Crew />
        <LinksSection />
      </main>
      <Footer />
      <Dock />
      {seriesId && <SeriesSheet id={seriesId} onClose={() => setSeriesId(null)} />}
      {video && <VideoModal video={video} onClose={() => setVideo(null)} />}
    </ActionsContext.Provider>
  );
}

export default function App() {
  return (
    <AchProvider>
      <Site />
    </AchProvider>
  );
}
