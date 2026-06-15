import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Home from "@/pages/Home";
import Lobby from "@/pages/Lobby";
import Stats from "@/pages/Stats";
import Profile from "@/pages/Profile";
import WordRain from "@/games/WordRain";
import TypingSprint from "@/games/TypingSprint";
import BlockBuster from "@/games/BlockBuster";
import StoryMode from "@/games/StoryMode";

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/lobby" element={<Lobby />} />
        <Route path="/game/word-rain" element={<WordRain />} />
        <Route path="/game/typing-sprint" element={<TypingSprint />} />
        <Route path="/game/block-buster" element={<BlockBuster />} />
        <Route path="/game/story-mode" element={<StoryMode />} />
        <Route path="/stats" element={<Stats />} />
        <Route path="/profile" element={<Profile />} />
      </Routes>
    </Router>
  );
}
