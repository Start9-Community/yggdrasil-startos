import { actions } from '../actions'
import { restoreInit } from '../backups'
import { dependencies } from '../dependencies'
import { setInterfaces } from '../interfaces'
import { exportUrls, registerUrlPlugin } from '../plugin/url'
import { sdk } from '../sdk'
import { versionGraph } from '../versions'
import { seedConfig } from './seedConfig'
import { watchPeering } from './watchPeering'

export const init = sdk.setupInit(
  restoreInit,
  versionGraph,
  seedConfig,
  setInterfaces,
  actions,
  dependencies,
  registerUrlPlugin,
  exportUrls,
  watchPeering,
)

export const uninit = sdk.setupUninit(versionGraph)
