export default function About() {
  return (
    <section className="m-auto flex flex-col items-center space-y-5 bg-white/60 p-5 rounded">
      <h1 className="text-2xl font-bold">Tier list</h1>

      <p className="text-center">
        This is a client only tier list generator. <br />
        Everything is stored locally in you browser indexedDB, no data is
        collected.
        <br />
        You can import / export data from the settings menu.
      </p>
    </section>
  );
}
