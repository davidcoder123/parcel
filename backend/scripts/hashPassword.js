import bcrypt from "bcryptjs";

const password = process.argv[2];
if (!password) {
  console.error("Usage: node scripts/hashPassword.js <password>");
  process.exit(1);
}

bcrypt.hash(password, 12).then((hash) => {
  console.log("\nCopy this into backend/.env as ADMIN_PASSWORD_HASH:\n");
  console.log(hash);
  console.log("");
});
