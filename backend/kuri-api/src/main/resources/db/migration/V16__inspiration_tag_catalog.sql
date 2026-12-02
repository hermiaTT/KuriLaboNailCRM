CREATE TABLE inspiration_tag (
    id uuid PRIMARY KEY,
    name varchar(60) NOT NULL,
    normalized_name varchar(60) NOT NULL UNIQUE,
    active boolean NOT NULL DEFAULT true,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE nail_set_tag (
    nail_set_id uuid NOT NULL REFERENCES nail_set(id) ON DELETE CASCADE,
    tag_id uuid NOT NULL REFERENCES inspiration_tag(id),
    PRIMARY KEY (nail_set_id, tag_id)
);

CREATE INDEX nail_set_tag_tag_idx ON nail_set_tag(tag_id, nail_set_id);

INSERT INTO inspiration_tag (id, name, normalized_name)
SELECT CAST(md5(lower(trim(tag))) AS uuid), min(trim(tag)), lower(trim(tag))
FROM nail_set
WHERE tag IS NOT NULL AND trim(tag) <> ''
GROUP BY lower(trim(tag));

INSERT INTO nail_set_tag (nail_set_id, tag_id)
SELECT id, CAST(md5(lower(trim(tag))) AS uuid)
FROM nail_set
WHERE tag IS NOT NULL AND trim(tag) <> '';
