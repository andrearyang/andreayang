import HeadObject from '../components/head';
import Footer from '../components/foot';

const FEED = 'https://www.pinterest.com/andreayangr/inspo.rss';

async function getPins() {
  const res = await fetch(FEED);
  if (!res.ok) throw new Error(`Pinterest feed returned ${res.status}`);
  const xml = await res.text();
  return xml
    .split('<item>')
    .slice(1)
    .map((item) => {
      const src = item.match(/https:\/\/i\.pinimg\.com\/[^"'\s&<]+/)?.[0];
      const link = item.match(/<link>(.*?)<\/link>/)?.[1];
      // Ask for the bigger version of the thumbnail
      return src && link ? { src: src.replace('/236x/', '/736x/'), link } : null;
    })
    .filter(Boolean);
}

export async function getStaticProps() {
  let pins = [];
  try {
    pins = await getPins();
    if (!pins.length) throw new Error('Pinterest feed had no pins');
  } catch (err) {
    console.error(err);
    // During a refresh, throwing keeps the last good page online
    if (process.env.NEXT_PHASE !== 'phase-production-build') throw err;
  }
  // Check the board again at most once an hour
  return { props: { pins }, revalidate: 3600 };
}

// Repeating pattern of tilts and sizes so the collage feels hand-placed
const styles = [
  '-rotate-3 w-full',
  'rotate-2 w-4/5 ml-auto',
  'rotate-1 w-11/12',
  '-rotate-2 w-3/4 mx-auto',
  'rotate-3 w-full',
  '-rotate-1 w-5/6',
];

export default function Inspo({ pins }) {
  return (
    <div className="min-h-screen flex flex-col bg-white">
      <HeadObject>
        <title>Inspo | Andrea Yang</title>
      </HeadObject>

      <div className="px-6 pt-2 flex-1">
        <div className="max-w-5xl mx-auto">
          <h1 className="text-black font-normal text-5xl sm:text-6xl mb-12">inspo</h1>

          <div className="grid grid-cols-3 gap-3 items-start">
            {[0, 1, 2].map((col) => (
              <div key={col}>
                {/* Pins are dealt left to right across the three columns */}
                {pins.map((pin, i) =>
                  i % 3 === col ? (
                    <a
                      key={pin.link}
                      href={pin.link}
                      target="_blank"
                      rel="noreferrer"
                      className="block mb-1"
                    >
                      <img
                        src={pin.src}
                        alt="Pin from my inspo board"
                        loading="lazy"
                        className={`${styles[i % styles.length]} block relative border-4 border-white shadow-md transition duration-300 hover:rotate-0 hover:scale-105 hover:z-10`}
                      />
                    </a>
                  ) : null
                )}
                {/* The painting is framed like the pins, in the right column */}
                {col === 2 && (
                  <img
                    src="/inspo-corner.jpg"
                    alt="Painting of Link beside a glowing pool and a mossy stone figure"
                    className="block w-full mt-2 rotate-2 border-4 border-white shadow-md transition duration-300 hover:rotate-0 hover:scale-105"
                  />
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}