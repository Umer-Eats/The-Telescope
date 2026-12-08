/** Fresh illustrated galaxy; bitmap layers move continuously without redrawing particles. */
export function GalaxyArt() {
  return (
    <div className="pixel-galaxy-scene">
      <img className="pixel-galaxy-image" src="/art/observatory-galaxy-natural.png" alt="" draggable={false} />
      <span className="pixel-spark spark-one" /><span className="pixel-spark spark-two" /><span className="pixel-spark spark-three" />
    </div>
  );
}
