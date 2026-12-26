import * as dotenv from 'dotenv'
dotenv.config()
import * as path from 'path'
import { collectClientRoutes, loadEndpointTree } from './endpoint_loader'
import { generateClientTypes } from './client_types'

const endpointTree = loadEndpointTree(path.join(__dirname, 'endpoints'))
const outputPath = path.resolve(__dirname, '../../web/shared/client.d.ts')
const changed = generateClientTypes(collectClientRoutes(endpointTree), outputPath)
console.log(changed ? `Generated ${outputPath}` : `${outputPath} is up to date`)
