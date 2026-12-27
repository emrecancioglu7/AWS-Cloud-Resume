# Ziyaretçi istatistikleri: günlük sayaçlar.
#   pk = STATS    sk = <gün>#<olay>#<kaynak>#<sayfa>
# Tablo adındaki "portfolio" ve gsi1, 2026-12-27'de kaldırılan fon takibinden kaldı; adı değiştirmek tabloyu
# (ve istatistikleri) silip yeniden oluşturur, bu yüzden böyle bırakıldı.
resource "aws_dynamodb_table" "portfolio" {
  name         = "${var.project_name}-portfolio"
  billing_mode = "PAY_PER_REQUEST" # ücretsiz katmana uygun, sabit kapasite maliyeti yok

  hash_key  = "pk"
  range_key = "sk"

  attribute {
    name = "pk"
    type = "S"
  }

  attribute {
    name = "sk"
    type = "S"
  }

  attribute {
    name = "gsi1pk"
    type = "S"
  }

  attribute {
    name = "gsi1sk"
    type = "S"
  }

  global_secondary_index {
    name            = "gsi1"
    hash_key        = "gsi1pk"
    range_key       = "gsi1sk"
    projection_type = "ALL"
  }

  point_in_time_recovery {
    enabled = true
  }
}
