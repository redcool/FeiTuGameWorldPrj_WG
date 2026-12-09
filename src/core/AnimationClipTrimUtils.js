// AnimationClipTrimUtils.js — 零 DOM / 零 Three.js 依赖的动画剪辑时间窗裁切纯函数（便于 Node 单元测试与浏览器加载器共享）。
// 根因修复（决策 #38 反馈 #2）：anim_land.glb 原片 0.00~0.70s 包含起跳与 107cm 空中悬停帧，
// 仅 0.70~1.08s 为真实触地屈膝缓冲与起身段，裁切后落地瞬间严禁复播空中悬浮。

export function trimAnimationClipTimeWindow(clip, startSeconds, endSeconds) {
  if (!clip || !Array.isArray(clip.tracks)) {
    return clip;
  }
  const safeStart = Math.max(0, Number(startSeconds) || 0);
  const rawDuration = Number(clip.duration) || 0;
  const safeEnd = Math.min(
    rawDuration > 0 ? rawDuration : endSeconds,
    Math.max(safeStart + 0.05, Number(endSeconds) || rawDuration)
  );
  const trimmedDuration = Math.max(0.05, safeEnd - safeStart);
  const trimmedTracks = [];

  for (const track of clip.tracks) {
    const times = track.times;
    const values = track.values;
    if (!times || times.length === 0 || !values) continue;
    const stride = Math.max(1, Math.round(values.length / times.length));
    const nextTimes = [];
    const nextValues = [];

    for (let i = 0; i < times.length; i += 1) {
      const t = times[i];
      if (t >= safeStart - 1e-4 && t <= safeEnd + 1e-4) {
        nextTimes.push(Math.max(0, Number((t - safeStart).toFixed(5))));
        const base = i * stride;
        for (let k = 0; k < stride; k += 1) {
          nextValues.push(values[base + k]);
        }
      }
    }

    if (nextTimes.length === 0) {
      let nearestIdx = 0;
      let nearestDist = Infinity;
      for (let i = 0; i < times.length; i += 1) {
        const d = Math.abs(times[i] - safeStart);
        if (d < nearestDist) {
          nearestDist = d;
          nearestIdx = i;
        }
      }
      nextTimes.push(0);
      for (let k = 0; k < stride; k += 1) {
        nextValues.push(values[nearestIdx * stride + k]);
      }
    }

    const TrackCtor = track.constructor;
    const rebuilt =
      typeof TrackCtor === 'function' && TrackCtor.name && TrackCtor.name !== 'Object'
        ? new TrackCtor(track.name, new Float32Array(nextTimes), new Float32Array(nextValues))
        : {
            ...track,
            times: new Float32Array(nextTimes),
            values: new Float32Array(nextValues),
          };
    trimmedTracks.push(rebuilt);
  }

  if (typeof clip.clone === 'function') {
    const cloned = clip.clone();
    cloned.tracks = trimmedTracks;
    cloned.duration = trimmedDuration;
    return cloned;
  }
  return {
    ...clip,
    tracks: trimmedTracks,
    duration: trimmedDuration,
  };
}
