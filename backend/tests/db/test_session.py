"""Tests for database session module."""

from contextlib import suppress
from unittest.mock import MagicMock, patch

from app.db.session import get_database_url, get_db


class TestGetDatabaseUrl:
    """Test database URL conversion."""

    def test_get_database_url_postgresql(self):
        """Test that postgresql:// is converted to postgresql+psycopg://."""
        with patch("app.db.session.settings") as mock_settings:
            mock_settings.database_url = "postgresql://user:pass@localhost:5432/dbname"

            result = get_database_url()

            assert result == "postgresql+psycopg://user:pass@localhost:5432/dbname"

    def test_get_database_url_already_psycopg(self):
        """Test that postgresql+psycopg:// URLs are left unchanged."""
        with patch("app.db.session.settings") as mock_settings:
            mock_settings.database_url = (
                "postgresql+psycopg://user:pass@localhost:5432/dbname"
            )

            result = get_database_url()

            assert result == "postgresql+psycopg://user:pass@localhost:5432/dbname"

    def test_get_database_url_sqlite(self):
        """Test that sqlite URLs are left unchanged."""
        with patch("app.db.session.settings") as mock_settings:
            mock_settings.database_url = "sqlite:///./test.db"

            result = get_database_url()

            assert result == "sqlite:///./test.db"


class TestGetDb:
    """Test database session generator."""

    @patch("app.db.session.SessionLocal")
    def test_get_db_yields_session(self, mock_session_local):
        """Test that get_db yields a database session."""
        # Setup mock
        mock_session = MagicMock()
        mock_session_local.return_value = mock_session

        # Create generator
        gen = get_db()

        # Get the yielded session
        session = next(gen)

        assert session == mock_session

    @patch("app.db.session.SessionLocal")
    def test_get_db_closes_session(self, mock_session_local):
        """Test that get_db closes the session after use."""
        # Setup mock
        mock_session = MagicMock()
        mock_session_local.return_value = mock_session

        # Create generator
        gen = get_db()

        # Get the yielded session
        next(gen)

        # Trigger the finally block by closing the generator
        with suppress(StopIteration):
            gen.close()

        # Verify session was closed
        mock_session.close.assert_called_once()

    @patch("app.db.session.SessionLocal")
    def test_get_db_closes_session_on_exception(self, mock_session_local):
        """Test that get_db closes session even if exception occurs."""
        # Setup mock
        mock_session = MagicMock()
        mock_session_local.return_value = mock_session

        # Create generator
        gen = get_db()

        # Get the yielded session
        next(gen)

        # Simulate an exception by throwing into generator
        with suppress(Exception):
            gen.throw(Exception("Test exception"))

        # Verify session was closed
        mock_session.close.assert_called_once()
