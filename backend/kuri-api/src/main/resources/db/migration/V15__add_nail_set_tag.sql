ALTER TABLE nail_set
    ADD COLUMN tag varchar(60);

CREATE INDEX nail_set_tag_idx
    ON nail_set (lower(tag))
    WHERE tag IS NOT NULL;
