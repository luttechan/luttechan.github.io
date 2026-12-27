"use strict";
/* One four-column sheet per character. A whole conversation keeps the same scale. */
const calixDolls = (() => {
  const greetings = { clone: 5, lisette: 5, kana: 5 };
  const reactions = {
    clone: [5, 2, 9, 1, 16, 7, 12, 6, 23, 0, 4, 19, 20, 14, 13],
    lisette: [5, 6, 10, 3, 18, 7, 12, 23, 13, 0, 4, 9, 20, 18, 3, 1],
    kana: [
      5, 3, 1, 9, 10, 0, 7, 8, 12, 15, 11, 23, 1, 6, 16, 10, 12, 4, 11, 20, 2, 7, 4, 2, 13, 14, 1, 2, 7, 10,
      0, 11, 18, 3, 13, 3, 16, 11, 10, 4, 20, 5, 2, 18, 20, 16, 7, 18, 19, 20, 0, 22, 18, 13, 2,
    ],
  };
  const cuts = {
    clone: {
      1: [5, 3],
      2: [4, 10, 18],
      3: [6, 9],
      4: [3, 18],
      5: [15, 4],
      6: [9, 10, 12],
      7: [1, 16],
      8: [5],
      9: [20, 0, 6],
    },
    lisette: {
      1: [5, 18],
      2: [10, 16],
      4: [9, 1, 0],
      5: [7, 11],
      7: [3],
      10: [0, 13],
      13: [20],
      14: [0, 9, 3, 20],
      16: [5],
      17: [0, 3, 1, 16],
      18: [3, 1, 9, 12],
    },
    kana: {
      1: [5, 18, 3],
      2: [4, 0, 20],
      7: [7, 11],
      10: [1, 18, 3],
      14: [0, 20],
      16: [2, 0, 0, 18],
      17: [18, 19],
      21: [3, 0],
      23: [0, 3, 13],
      30: [7],
      31: [11, 0, 3, 20],
    },
  };
  const other = {
    "clone-cheek": [20, 3, 18],
    "lisette-funeral": [3, 18, 1, 0],
    "lisette-focus": [10, 6],
    "clone-time": [7, 3, 18, 16],
  };
  function pose(panel, frame) {
    const sprite = panel.querySelector(".doll");
    if (!sprite) return;
    sprite.style.setProperty("--x-cell", String(frame % 4));
    sprite.style.setProperty("--y-cell", String(Math.floor(frame / 4)));
  }
  function show(panel, key, lines, index) {
    const [actor, kind, idx] = key.split("-");
    const character = panel.dataset.actor;
    const speaker = { clone: "클로네", lisette: "리제트", kana: "가나" }[character];
    // Stepping back must restore both characters, including the one listening.
    while (index >= 0 && lines[index][0] !== speaker) --index;
    const frame =
      index < 0
        ? 0
        : kind === "voice"
          ? reactions[actor]?.[Number(idx) - 1]
          : (cuts[actor]?.[Number(idx)] || other[key])?.[index];
    pose(panel, frame ?? 0);
  }
  function set(stage, item) {
    stage.dataset.place = /심야|야간|불 좀|어둡|방치|하루 종료|이불 속/.test(item.title)
      ? "late"
      : /커피|독서|집중|업무|통신|조명|반복|경제관념/.test(item.title)
        ? "library"
        : "orchard";
  }
  return { show, pose, set, greetings };
})();
