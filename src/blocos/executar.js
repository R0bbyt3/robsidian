export function createRunner() {
  let worker, language;
  return function run(test) {
    return new Promise((resolve) => {
      if (!worker || language !== test.c) {
        worker?.terminate();
        worker = new Worker('/aulas/runner.js');
        language = test.c;
      }
      const timer = setTimeout(stop, 90000);
      function stop() {
        clearTimeout(timer);
        worker.terminate();
        worker = null;
        resolve({ error: 'Execução interrompida. Tente novamente.' });
      }
      worker.onerror = stop;
      worker.onmessage = ({ data }) => {
        clearTimeout(timer);
        resolve(data);
      };
      worker.postMessage(test);
    });
  };
}
