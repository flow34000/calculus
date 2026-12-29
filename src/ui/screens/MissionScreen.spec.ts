import { flushPromises, mount } from '@vue/test-utils'
import { describe, expect, it } from 'vite-plus/test'
import { createMemoryHistory } from 'vue-router'
import { EMPTY_PROGRESS } from '../../application/ports'
import { fakeServices } from '../../application/testing/fakeServices'
import { ADDITION, type Course } from '../../domain/course/catalogue'
import { createAppRouter } from '../router'
import { servicesKey } from '../services'
import MissionScreen from './MissionScreen.vue'

/** L’écran d’une mission déjà passée par le test de départ, à sa première étape. */
async function openMission(course: Course) {
  const router = createAppRouter(createMemoryHistory())
  await router.push('/')
  const services = fakeServices({ ...EMPTY_PROGRESS, testedCourses: ['addition'] })
  const place = { course, worldPath: '/lune', mapPath: '/lune/x', missionPath: '/lune/x/mission' }
  const screen = mount(MissionScreen, {
    props: { place },
    global: { plugins: [router], provide: { [servicesKey]: services } },
  })
  await flushPromises()
  return {
    header: screen.find('.progress span').text(),
    bars: screen.findAll('.bar').length,
    lit: screen.findAll('.bar--on').length,
  }
}

describe('en-tête d’une mission', () => {
  it('compte quatre étapes avec « voir »', async () => {
    expect(await openMission(ADDITION)).toEqual({ header: 'Voir, étape 1 sur 4', bars: 4, lit: 1 })
  })

  it('compte trois étapes sans « voir »', async () => {
    expect(await openMission({ ...ADDITION, hasSee: false })).toEqual({
      header: 'Comprendre, étape 1 sur 3',
      bars: 3,
      lit: 1,
    })
  })
})
