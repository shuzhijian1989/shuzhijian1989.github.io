import { onBeforeUnmount, ref } from 'vue'
import { onHide } from '@dcloudio/uni-app'

function createPlayer(onEnded, onError) {
  // #ifdef H5
  // 浏览器在音频加载时切题会拒绝上一次的 play()。直接处理它的 Promise。
  const audio = new Audio()
  audio.onended = onEnded
  audio.onerror = onError
  return {
    play(src) {
      audio.src = import.meta.env.BASE_URL + src.slice(1)
      audio.play().catch(onError)
    },
    destroy() { audio.pause() }
  }
  // #endif
  // #ifndef H5
  const player = uni.createInnerAudioContext()
  player.onEnded(onEnded)
  player.onError(onError)
  return {
    play(src) {
      player.src = src
      player.play()
    },
    destroy() { player.destroy() }
  }
  // #endif
}

/** 一次只播一道听力题或一张图卡。切题时忽略上一段音频的延迟回调。 */
export function useEnglishAudio() {
  const speaking = ref('')
  let playback

  function stopAudio() {
    const player = playback
    playback = null
    speaking.value = ''
    player?.destroy()
  }

  function playAudio(id, sounds) {
    stopAudio()
    const player = createPlayer(playNext, handleError)
    playback = player
    speaking.value = id
    let index = 0
    function playNext() {
      if (player !== playback) return
      if (index === sounds.length) return stopAudio()
      player.play(sounds[index++])
    }
    function handleError() {
      if (player !== playback) return
      stopAudio()
      uni.showToast({ title: '暂时无法播放，请再试一次', icon: 'none' })
    }
    playNext()
  }

  onHide(stopAudio)
  onBeforeUnmount(stopAudio)
  return { speaking, playAudio, stopAudio }
}
