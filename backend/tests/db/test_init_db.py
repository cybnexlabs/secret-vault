"""Tests for database initialization module."""

from unittest.mock import MagicMock, patch

from app.db.init_db import drop_db, init_db


class TestInitDb:
    """Test database initialization functions."""

    @patch("app.db.init_db.Base")
    @patch("app.db.init_db.engine")
    def test_init_db_creates_tables(self, mock_engine, mock_base):
        """Test that init_db creates all database tables."""
        # Setup mock
        mock_metadata = MagicMock()
        mock_base.metadata = mock_metadata

        # Call function
        init_db()

        # Verify create_all was called with engine
        mock_metadata.create_all.assert_called_once_with(bind=mock_engine)

    @patch("app.db.init_db.Base")
    @patch("app.db.init_db.engine")
    def test_drop_db_drops_tables(self, mock_engine, mock_base):
        """Test that drop_db drops all database tables."""
        # Setup mock
        mock_metadata = MagicMock()
        mock_base.metadata = mock_metadata

        # Call function
        drop_db()

        # Verify drop_all was called with engine
        mock_metadata.drop_all.assert_called_once_with(bind=mock_engine)
