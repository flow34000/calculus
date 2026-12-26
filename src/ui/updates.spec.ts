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
  it('s’applique tout de suite sur la carte', async () => {
    const { reload, onNewVersion } = await setup('/')

    onNewVersion()

    expect(reload).toHaveBeenCalledOnce()
  })

  it('s’applique aussi sur la carte du retour', async () => {
    const { reload, onNewVersion } = await setup('/terre')

    onNewVersion()

    expect(reload).toHaveBeenCalledOnce()
  })

  it('ne coupe pas une mission : elle attend le retour à la carte', async () => {
    const { router, reload, onNewVersion } = await setup('/mission')

    onNewVersion()
    expect(reload).not.toHaveBeenCalled()

    await router.push('/')
    expect(reload).toHaveBeenCalledOnce()
  })

  it('ne recharge rien sans nouvelle version', async () => {
    const { router, reload } = await setup('/mission')

    await router.push('/')

    expect(reload).not.toHaveBeenCalled()
  })
})
