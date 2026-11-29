// aa_bcafs_object.h (oder aa_sesam_ownership.h)

#ifndef AA_BCAFS_OBJECT_H
#define AA_BCAFS_OBJECT_H

#include <stdint.h>
#include <stddef.h>
#include "aa_crypto.h"          // SHA-256, HMAC-SHA512, XChaCha20-Poly1305, Ed25519/secp256k1
#include "aa_sesam_twist.h"     // die bereits existierende deterministische Ableitung

#define BCAFS_CHUNK_SIZE        4096
#define BCAFS_HASH_LEN          32
#define BCAFS_OBJECT_ID_MAX     80

typedef struct {
    uint8_t  content_hash[BCAFS_HASH_LEN];
    uint8_t  merkle_root[BCAFS_HASH_LEN];
    uint32_t version;
    uint8_t  owner_pubkey[32];          // oder 33 bei compressed
    uint64_t created_ts;
    // ... weitere Felder je nach RFC-0001
} bcafs_object_meta_t;

typedef enum {
    BCAFS_EVT_CREATE_OBJECT = 1,
    BCAFS_EVT_TRANSFER_OBJECT,
    BCAFS_EVT_GRANT_ACCESS,
    BCAFS_EVT_REVOKE_ACCESS,
    BCAFS_EVT_DELETE_OBJECT
} bcafs_event_type_t;

// Der entscheidende Punkt: eine nutzbare Instanz existiert nur,
// solange der aktuelle Ownership-State auf der History Book
// und die lokale DEK (Data Encryption Key) zusammenpassen.
int bcafs_object_create(
    const uint8_t *plaintext, size_t len,
    const aa_sesam_identity_t *identity,
    bcafs_object_meta_t *out_meta,
    uint8_t *out_chunks, size_t *out_chunks_len
);

int bcafs_object_transfer(
    const bcafs_object_meta_t *meta,
    const aa_sesam_identity_t *current_owner,
    const uint8_t *new_owner_pubkey,
    uint8_t *signed_event, size_t *signed_event_len
);

// Der harte Teil: Nach dem Transfer muss die alte lokale DEK
// unbrauchbar gemacht werden (oder nie exportierbar gewesen sein).
int bcafs_object_invalidate_local(const bcafs_object_meta_t *meta);

#endif
