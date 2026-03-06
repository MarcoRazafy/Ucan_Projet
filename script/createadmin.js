const bcrypt = require('bcryptjs')
const pool = require('../src/config/db')

async function createAdmin() {
  try {

    const admin_name = "admin"
    const email = "admin@gmail.com"
    const password = "123456"

    const hash = await bcrypt.hash(password, 10)

    await pool.query(
      `INSERT INTO admin (admin_name, email, password_hash)
       VALUES ($1,$2,$3)`,
      [admin_name, email, hash]
    )

    console.log("✅ Admin créé avec succès")

    process.exit()

  } catch (err) {
    console.error(err)
    process.exit(1)
  }
}

createAdmin()