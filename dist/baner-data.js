// Restore row order and leave absent properties absent, including on sparse
// features. Coordinates and IDs use integer offsets only when lossless.
function unpackTable({length, columns}) {
  const rows = Array.from({length}, () => ({}));
  for (const [name, units, values] of columns) {
    let total = 0;
    for (let i = 0; i < length; i++) {
      const value = values[i];
      if (value === null) continue;
      rows[i][name] = units ? (total += value) / units : value;
    }
  }
  return rows;
}

// Local previews use the source data directly. Expand production data in place
// so the packed columns can be released after loading.
export function unpackMap(data) {
  if (data.encoding !== 'delta-1') return data;
  delete data.encoding;
  if (data.values) {
    const samples = data.values;
    for (let i = 1; i < samples.length; i++) samples[i] += samples[i - 1];
    return data;
  }

  for (const group of ['roads', 'buildings', 'areas', 'places']) {
    if (data[group]?.columns) data[group] = unpackTable(data[group]);
  }
  for (const features of [data.roads, data.buildings, data.areas]) {
    for (const feature of features) {
      const offsets = feature.poly;
      if (Array.isArray(offsets[0])) continue;
      const points = new Array(offsets.length / 2);
      let x = 0, y = 0;
      for (let i = 0; i < offsets.length; i += 2) {
        x += offsets[i];
        y += offsets[i + 1];
        points[i / 2] = [x / 10, y / 10];
      }
      feature.poly = points;
    }
  }
  return data;
}
