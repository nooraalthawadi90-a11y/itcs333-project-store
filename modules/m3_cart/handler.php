<?php

$rest   = $GLOBALS['__route']['rest'] ?? '';
$method = $_SERVER['REQUEST_METHOD'];

$conn = db();

$input = json_body();

function cart_line($row) {
    return [
        'id'         => $row['id'],
        'product_id' => $row['product_id'],
        'qty'        => $row['qty'],
        'unit_price' => $row['price'],
        'subtotal'   => $row['price'] * $row['qty']
    ];
}

function cart_find_line($conn, $rest, $user_id) {
    $stmt = $conn->prepare("SELECT cart_items.id, cart_items.product_id, cart_items.qty, products.price
                            FROM cart_items, products
                            WHERE cart_items.product_id = products.id
                            AND cart_items.user_id = ?");
    $stmt->execute([$user_id]);

    while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
        if ($rest == '/' . $row['id']) {
            return $row;
        }
    }
    return false;
}

function cart_check_qty($qty) {
    if (!is_numeric($qty) || $qty < 1) {
        send_error(422, 'VALIDATION', ['fields' => ['qty' => 'must be >= 1']]);
    }
    return $qty;
}

if (!isset($_SESSION['user_id'])) {
    send_error(401, 'AUTH_REQUIRED');
}
$user_id = $_SESSION['user_id'];

try {
    if ($method == 'GET' && $rest == '') {

        $stmt = $conn->prepare("SELECT cart_items.id, cart_items.product_id, cart_items.qty, products.price
                                FROM cart_items, products
                                WHERE cart_items.product_id = products.id
                                AND cart_items.user_id = ?
                                ORDER BY cart_items.id");
        $stmt->execute([$user_id]);

        $lines = [];
        $total = 0;

        while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
            $line = cart_line($row);
            $lines[] = $line;
            $total = $total + $line['subtotal'];
        }

        send_json(200, ['data' => $lines, 'total' => $total]);

    } else if ($method == 'POST' && $rest == '') {

        $product_id = $input['product_id'] ?? null;
        if (!is_numeric($product_id) || $product_id < 1) {
            send_error(422, 'VALIDATION', ['fields' => ['product_id' => 'required']]);
        }
        $qty = cart_check_qty($input['qty'] ?? null);

        $stmt = $conn->prepare("SELECT id, price FROM products WHERE id = ?");
        $stmt->execute([$product_id]);
        $product = $stmt->fetch(PDO::FETCH_ASSOC);

        if (!$product) {
            send_error(404, 'PRODUCT_NOT_FOUND');
        }

        $stmt = $conn->prepare("SELECT id, qty FROM cart_items WHERE user_id = ? AND product_id = ?");
        $stmt->execute([$user_id, $product_id]);
        $old = $stmt->fetch(PDO::FETCH_ASSOC);

        if ($old) {
            $line_id = $old['id'];
            $qty = $old['qty'] + $qty;

            $stmt = $conn->prepare("UPDATE cart_items SET qty = ? WHERE id = ?");
            $stmt->execute([$qty, $line_id]);
        } else {
            $line_id = db_insert_and_get_id($conn, 'cart_items', [
                'user_id'    => $user_id,
                'product_id' => $product_id,
                'qty'        => $qty
            ]);
        }

        send_json(201, cart_line([
            'id'         => $line_id,
            'product_id' => $product_id,
            'qty'        => $qty,
            'price'      => $product['price']
        ]));

    } else if ($method == 'PATCH' && $rest != '') {

        $qty = cart_check_qty($input['qty'] ?? null);

        $row = cart_find_line($conn, $rest, $user_id);
        if (!$row) {
            send_error(404, 'NOT_FOUND');
        }

        $stmt = $conn->prepare("UPDATE cart_items SET qty = ? WHERE id = ? AND user_id = ?");
        $stmt->execute([$qty, $row['id'], $user_id]);

        $row['qty'] = $qty;
        send_json(200, cart_line($row));

    } else if ($method == 'DELETE' && $rest != '') {

        $row = cart_find_line($conn, $rest, $user_id);
        if (!$row) {
            send_error(404, 'NOT_FOUND');
        }

        $stmt = $conn->prepare("DELETE FROM cart_items WHERE id = ? AND user_id = ?");
        $stmt->execute([$row['id'], $user_id]);

        send_json(200, ['deleted' => true]);

    } else {
        send_error(404, 'NOT_FOUND');
    }

} catch (PDOException $e) {
    send_error(500, 'SERVER_ERROR');
}
