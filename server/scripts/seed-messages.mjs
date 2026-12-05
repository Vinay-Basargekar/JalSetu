// Writes the localized envelope messages to Firestore (or the emulator when FIRESTORE_EMULATOR_HOST is set).
import { Firestore } from '@google-cloud/firestore'
import { seedMessages } from '../messages.seed.mjs'

const db = new Firestore()
const batch = db.batch()
for (const [id, message] of Object.entries(seedMessages)) batch.set(db.collection('messages').doc(id), message)
await batch.commit()
console.log(`Seeded ${Object.keys(seedMessages).length} messages.`)
