# Contoh pengaturan environment variable untuk PowerShell (Windows 11).
# Salin baris di bawah ke terminal sebelum menjalankan k6.
# Ganti nilai akun sesuai akun uji Anda. Jangan commit kredensial asli.

$env:K6_BASE_URL="http://localhost:5000"
$env:K6_PEMASOK_USERNAME="your_test_username"
$env:K6_PEMASOK_PASSWORD="your_test_username"

# Opsional: sesuaikan beban
# $env:K6_LOAD_MAX_VUS="20"
# $env:K6_STRESS_MAX_VUS="50"
# $env:K6_STRESS_STEP="10"
# $env:K6_SPIKE_PEAK_VUS="50"
# $env:K6_SOAK_VUS="10"
# $env:K6_SOAK_DURATION="10m"

# Opsional: sesuaikan threshold
# $env:K6_P95_MS="1000"
# $env:K6_ERROR_RATE="0.01"
# $env:K6_CHECKS_RATE="0.99"
