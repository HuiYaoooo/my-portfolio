// Longitude increases to the right and latitude to the top. The three country
// coordinates are representative anchors; the archive has no photo-level GPS.
const places = {
  berlin: {
    coordinates: [13.40, 52.52],
    offsets: [
      [-.135, -.077], [.016, -.084], [.154, -.052], [-.092, .030], [.126, .068],
      [-.167, .102], [-.035, .140], [.059, .169], [.182, .189],
    ],
    branches: [[-1, 0], [0, 1], [-1, 3], [3, 5], [-1, 6], [6, 7], [-1, 4], [4, 2]],
  },
  paris: {
    coordinates: [2.35, 48.86],
    offsets: [[-.135, -.073], [-.068, .120]],
    branches: [[-1, 0], [-1, 1]],
  },
  switzerland: {
    coordinates: [8.23, 46.82],
    offsets: [
      [-.068, -.072], [.052, -.022], [-.141, .011], [-.053, .071],
      [.063, .103], [.137, .071], [-.188, .151], [-.013, .161],
    ],
    branches: [[-1, 0], [-1, 2], [2, 6], [-1, 3], [3, 7], [-1, 4], [4, 5]],
  },
  spain: {
    coordinates: [-3.70, 40.42],
    offsets: [[-.031, -.116], [.103, -.060], [-.059, .133], [.135, .165]],
    branches: [[-1, 0], [-1, 1], [-1, 2], [-1, 3]],
  },
  italy: {
    coordinates: [12.50, 42.80],
    offsets: [
      [-.232, .026], [-.115, .081], [.042, .023], [.189, .029],
      [-.286, .142], [-.170, .135], [-.018, .149], [.096, .104], [.224, .150],
      [-.210, .244], [-.089, .206], [.035, .250], [.133, .209], [.224, .269],
      [-.274, .337], [-.144, .352], [-.027, .318], [.093, .377], [.188, .384], [ .005, .421],
    ],
    branches: [[-1, 2], [-1, 1], [1, 0], [1, 5], [5, 4], [-1, 7], [7, 8], [7, 12],
      [-1, 6], [6, 10], [10, 9], [9, 14], [6, 11], [11, 17], [17, 18], [17, 19]],
  },
};

const routes = [['paris', 'spain'], ['paris', 'switzerland'], ['switzerland', 'berlin'], ['switzerland', 'italy']];
const depths = [.36, -.58, -.37, -.15, .09, .30, -.23, -.44, .25, -.48, .03];

const variation = (index, seed) => {
  const value = Math.sin((index + 1) * seed) * 43758.5453;
  return value - Math.floor(value);
};

export function groupPhotoPlaces(photos) {
  const locations = [];
  const markers = new Map();
  const spots = new Array(photos.length);
  const lines = [];

  for (const [id, place] of Object.entries(places)) {
    const indices = photos.flatMap((photo, index) => photo.city === id ? [index] : []);
    if (!indices.length) continue;
    const [longitude, latitude] = place.coordinates;
    const x = .16 + (longitude + 3.70) * .035;
    const y = .12 + (52.52 - latitude) * .044;
    const marker = { id, x, y, depth: -.31, photo: photos[indices[0]] };
    markers.set(id, marker);
    locations.push(marker);
    indices.forEach((index, localIndex) => {
      const [dx, dy] = place.offsets[localIndex] ?? [0, 0];
      spots[index] = { x: x + dx, y: y + dy, depth: depths[index % depths.length], index };
    });
    for (const [start, end] of place.branches) {
      if (end >= indices.length || start >= indices.length) continue;
      lines.push({ from: start === -1 ? marker : spots[indices[start]], to: spots[indices[end]], trunk: false });
    }
  }

  for (const [fromId, toId] of routes) {
    const from = markers.get(fromId);
    const to = markers.get(toId);
    if (from && to) lines.push({ from, to, trunk: true });
  }

  return { locations, spots, lines };
}

export function positionPhotoPlaces(photos, geography, width, height, top, bottom) {
  const focal = Math.min(width * 1.25, height * .96);
  const mapWidth = width * (width < 701 ? .88 : .84);
  const mapHeight = bottom - top;
  const insetX = (width - mapWidth) / 2;
  const positions = [...geography.locations, ...geography.spots];
  let middleX = .5;
  let middleY = .5;
  let groupScale = 1;

  if (geography.locations.length === 1) {
    const xs = positions.map(point => point.x);
    const ys = positions.map(point => point.y);
    const minX = Math.min(...xs), maxX = Math.max(...xs);
    const minY = Math.min(...ys), maxY = Math.max(...ys);
    middleX = (minX + maxX) / 2;
    middleY = (minY + maxY) / 2;
    groupScale = Math.min(2, .72 / Math.max(maxX - minX, maxY - minY));
  }

  const thumbnail = Math.min(mapWidth / 10.7, mapHeight / 8.8) * Math.sqrt(groupScale);
  const projection = new Map();
  for (const point of positions) {
    const x = insetX + (.5 + (point.x - middleX) * groupScale) * mapWidth;
    const y = top + (.5 + (point.y - middleY) * groupScale) * mapHeight;
    projection.set(point, { x, y, depth: point.depth });
  }

  const footprints = geography.spots.map((spot, index) => {
    const point = projection.get(spot);
    const aspect = photos[index].width / photos[index].height;
    const size = thumbnail * (.76 + variation(index, 6.33) * .61);
    const openingWidth = Math.min(size, thumbnail * 1.1 * aspect);
    return { ...point, width: openingWidth, aspect };
  });

  // Preserve small gaps as the scene changes aspect ratio. Keep the hand
  // positioned centers fixed and fit each print within its neighbors' space.
  for (let index = 0; index < footprints.length; index++) {
    for (let other = index + 1; other < footprints.length; other++) {
      const a = footprints[index];
      const b = footprints[other];
      const gap = 3;
      const widthRatio = (Math.abs(a.x - b.x) - gap) * 2 / (a.width + b.width);
      const heightRatio = (Math.abs(a.y - b.y) - gap) * 2 / (a.width / a.aspect + b.width / b.aspect);
      const fit = Math.max(.4, widthRatio, heightRatio);
      if (fit < 1) {
        a.width *= fit;
        b.width *= fit;
      }
    }
  }

  const toWorld = ({ x, y, depth }) => ({
    x: (x - width / 2) * (1 - depth),
    y: (y - height / 2) * (1 - depth),
    z: depth * focal,
  });
  const prints = footprints.map(footprint => ({
    ...toWorld(footprint),
    width: footprint.width * (1 - footprint.depth),
    aspect: footprint.aspect,
  }));
  const labels = geography.locations.map(marker => toWorld(projection.get(marker)));
  const lines = geography.lines.map(({ from, to }) => ({
    from: from.index === undefined ? toWorld(projection.get(from)) : prints[from.index],
    to: to.index === undefined ? toWorld(projection.get(to)) : prints[to.index],
  }));

  return { width, height, focal, prints, labels, lines };
}
