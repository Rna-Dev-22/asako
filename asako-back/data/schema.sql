CREATE SCHEMA asako;

CREATE  TABLE asako.clients (
	id                   INT  NOT NULL   AUTO_INCREMENT  PRIMARY KEY,
	first_name           VARCHAR(35)  NOT NULL     ,
	last_name            VARCHAR(35)  NOT NULL     ,
	mail                 VARCHAR(35)  NOT NULL     ,
	password             VARCHAR(255)  NOT NULL     ,
	phones               JSON  NOT NULL     ,
	CONSTRAINT mail UNIQUE ( mail )
) ENGINE=InnoDB AUTO_INCREMENT=44 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
