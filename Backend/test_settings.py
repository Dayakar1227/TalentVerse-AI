from config.settings import settings


def test_settings_have_safe_defaults():
    assert settings.SECRET_KEY
    assert settings.DB_NAME == "Talentverse"
    assert settings.ALGORITHM == "HS256"
