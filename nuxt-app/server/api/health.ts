export default defineEventHandler(() => {
  return {
    status: 'ok',
    instance: process.env.INSTANCE_ID || 'unknown',
    timestamp: new Date().toISOString(),
  }
})
