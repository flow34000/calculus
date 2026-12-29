import { describe, expect, it, vi } from 'vite-plus/test'
import { createMemoryHistory } from 'vue-router'
import { createAppRouter } from './router'
import { reloadOnlyOnMap } from './updates'

async function setup(path: string) {
  const router = createAppRouter(createMemoryHistory())
  await router.push(path)
  const reload = vi.fn()
  return { router, reload, onNewVersion: reloadOnlyOnMap(router, reload) }
}

describe('nouvelle version', () => {
  it.each(['/', '/lune', '/terre', '/lune/completer', '/terre/manque'])(
    's’applique tout de suite hors mission : %s',
    async (path) => {
      const { reload, onNewVersion } = await setup(path)

      onNewVersion()

      expect(reload).toHaveBeenCalledOnce()
    },
  )

  it('attend aussi qu’on ait quitté l’Espace adulte', async () => {
    const { reload, onNewVersion } = await setup('/adulte')

    onNewVersion()

    expect(reload).not.toHaveBeenCalled()
  })

  it('ne coupe pas une mission : elle attend le retour à la carte', async () => {
    const { router, reload, onNewVersion } = await setup('/lune/completer/mission')

    onNewVersion()
    expect(reload).not.toHaveBeenCalled()

    await router.push('/lune/completer')
    expect(reload).toHaveBeenCalledOnce()
  })

  it('ne recharge rien sans nouvelle version', async () => {
    const { router, reload } = await setup('/lune/completer/mission')

    await router.push('/')

    expect(reload).not.toHaveBeenCalled()
  })
})
