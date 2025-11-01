$(function () {
    $('[data-toggle="tooltip"]').tooltip();
    $('#datepicker input').datepicker({
        weekStart: 1,
        autoclose: true,
        todayHighlight: true,
        format: 'dd/mm/yyyy',
        language: "vi"
    });
    $("#list_types").change(function () {
        var name_menu = $("#name_menu");
        if (name_menu.val() == "") {
            var that = $(this),
                text_menu = that.find("option:selected").text();
            text_menu = text_menu.replace("|------", "");
            text_menu = text_menu.replace("|--", "");
            name_menu.val(text_menu);
        }
    });

    $(".cajax").change(function (e) {
        var that = $(this),
            that_val = 0,
            that_attr = that.data("attr"),
            that_key = that.parents("*[data-key]").data("key"),
            that_url = that.parents(".grid-view").data("url");

        if (that.attr("type") == "checkbox") {
            if (that.is(":checked")) that_val = 1;
        } else that_val = that.val();

        runAjax({
            url: that_url,
            id: that_key,
            val: that_val,
            attr: that_attr,
        });
    });

    $("#list_imgs").on("click", ".box_di a.delete_img", function (e) {
        e.preventDefault();
        var that = $(this);
        $.ajax({
            url: that.attr("href"),
            context: that,
            type: "POST",
            success: function (data) {
                if (data.status) {
                    that.parents(".box_di").remove();
                }
            },
        });
    });

    $(".list-lv .all-task").click(function (e) {
        e.preventDefault();
        $(this)
            .parents(".list-lv")
            .find('input[type="checkbox"]')
            .prop("checked", true);
    });

    $(".list-lv .none-task").click(function (e) {
        e.preventDefault();
        $(this)
            .parents(".list-lv")
            .find('input[type="checkbox"]')
            .prop("checked", false);
    });

    $(".active_form").click(function (e) {
        e.preventDefault();
        $(this).parents(".vn-main").find("form").submit();
    });

    // $('.switch_form').click(function(e) {
    // 	if ( confirm('Khi chuyển chế độ, bạn cần lưu trước nếu không sẽ mất thông tin bạn đang nhập. Bạn muốn chuyển luôn không?'))
    // 		return true;

    // 	e.preventDefault();
    // });


    var basePath = $(".base-path").attr("data-base");

    $(".submit_redirect_image").click(function (e) {
        e.preventDefault();
        var form = $(this).parents(".vn-main").find("form");
        var btn = $(".submit_redirect_image");

        $.ajax({
            type: "POST",
            url: btn.attr("href"), // Chọn action bằng href của button
            data: form.serialize(),
            dataType: "json",
            success: function (response) {
                console.log(response);
                if (response.status == 1) {
                    console.log(true);
                    $("#product-pid").attr("value", response.model_id); // Update trường pid bằng id vừa tạo (Để kiểm tra trùng lặp)

                    var values_wrapper = $(".product-property"); // Hiển thị các giá trị thuộc tính bằng json trả về
                    values_wrapper.empty();
                    for (var i in response.property_list) {
                        if (response.property_list[i].child.length > 0) {
                            item = response.property_list[i];
                            values_wrapper.append(
                                '<strong class="title-box">' + item.name + "</strong>"
                            );
                            for (var j in item.child) {
                                child_item = item.child[j];

                                values_wrapper.append(
                                    `<a class='alert alert-primary property-value-option' data-id='${
                                        child_item.id
                                        }'>
                      <b>${child_item.name}</b>
                      <div class='price d-none'>
                        <label for='property-price-${
                                        child_item.id
                                        }'>Giá: </label>
                        <input
                          type="number"
                          id='property-price-${child_item.id}'
                          class="property-price form-control form-control-sm disabled"
                          placeholder='${response.price}'
                          value='${child_item.price ?? ""}'>
                      </div>
                      <div class="status d-none">
                        <label for='property-status-${
                                        child_item.id
                                        }'>Phân loại: </label>
                        <input
                          type="checkbox"
                          id='property-status-${child_item.id}'
                          class="property-status form-control form-control-sm disabled"
                          ${child_item.active == 1 ? "checked" : ""}>
                      </div>
                      <img src='${basePath}/${child_item.path}'>
                    </a>`
                                );
                            }
                        }
                    }

                    var images_wrapper = $(".product-images"); // Hiển thị các hình ảnh bằng json trả về
                    images_wrapper.empty();
                    for (var i in response.img) {
                        item = response.img[i];
                        images_wrapper.append(
                            `<a class="property-value-image fit" data-img_id="${item.id}">
                <img class="fit" src="${basePath}/${item.path} ">
              </a>`
                        );
                    }

                    $("#picture-modal").modal("show");
                    valuesHandler();
                    imagesHandler();
                    propertyPriceHandler();
                    propertyStatusHandler();
                }
                else {

                    $.each(response, function (key, val) {
                        $(".field-" + key)
                            .children(".help-block")
                            .html(val);
                        $(".field-" + key).addClass("has-error");
                    });
                }
            },
        });
        return false;
    });
    $(".submit_redirect_image1").click(function (e) {
        e.preventDefault();
        var form = $(this).parents(".vn-main").find("form");
        var btn = $(".submit_redirect_image");

        $.ajax({
            type: "POST",
            url: btn.attr("href"), // Chọn action bằng href của button
            data: form.serialize(),
            dataType: "json",
            success: function (response) {
                if (response.status == 1) {
                    $("#product-pid").attr("value", response.model_id); // Update trường pid bằng id vừa tạo (Để kiểm tra trùng lặp)

                    var values_wrapper = $(".product-property"); // Hiển thị các giá trị thuộc tính bằng json trả về
                    values_wrapper.empty();
                    for (var i in response.property_list) {
                        if (response.property_list[i].child.length > 0) {
                            item = response.property_list[i];
                            values_wrapper.append(
                                '<strong class="title-box">' + item.name + "</strong>"
                            );
                            for (var j in item.child) {
                                child_item = item.child[j];

                                values_wrapper.append(
                                    `<a class='alert alert-primary property-value-option' data-id='${
                                        child_item.id
                                        }'>
                      <b>${child_item.name}</b>
                      <div class='price'>
                        <label for='property-price-${
                                        child_item.id
                                        }'>Giá: </label>
                        <input
                          type="number"
                          id='property-price-${child_item.id}'
                          class="property-price form-control form-control-sm disabled"
                          placeholder='${response.price}'
                          value='${child_item.price ?? ""}'>
                      </div>
                      <div class="status">
                        <label for='property-status-${
                                        child_item.id
                                        }'>Phân loại: </label>
                        <input
                          type="checkbox"
                          id='property-status-${child_item.id}'
                          class="property-status form-control form-control-sm disabled"
                          ${child_item.active == 1 ? "checked" : ""}>
                      </div>
                      <img src='${basePath}/${child_item.path}'>
                    </a>`
                                );
                            }
                        }
                    }

                    var images_wrapper = $(".product-images"); // Hiển thị các hình ảnh bằng json trả về
                    images_wrapper.empty();
                    for (var i in response.img) {
                        item = response.img[i];
                        images_wrapper.append(
                            `<a class="property-value-image fit" data-img_id="${item.id}">
                <img class="fit" src="${basePath}/${item.path} ">
              </a>`
                        );
                    }

                    $("#picture-modal").modal("show");
                    valuesHandler();
                    imagesHandler();
                    propertyPriceHandler();
                    propertyStatusHandler();
                } else {
                    $.each(response, function (key, val) {
                        $(".field-" + key)
                            .children(".help-block")
                            .html(val);
                        $(".field-" + key).addClass("has-error");
                    });
                }
            },
        });
        return false;
    });
    // Gán ID của attachment vào Property_product

    function valuesHandler() {
        var value_btn = $(".property-value-option");
        var images_wrapper = $(".product-images");

        // Lưu class active vào Nút đang được chọn
        $(".property-value-option").on('click', "img", function (e) {
            e.preventDefault();
            console.log(1);
            removeActiveClass();
            $(this).parent(".property-value-option").addClass("active");
            images_wrapper.removeClass("d-none");
        });

        function removeActiveClass() {
            value_btn.removeClass("active");
        }
    }

    function imagesHandler() {
        // Gán id của attachment vào trong Property_product
        var image_element = $(".property-value-image");
        var images_wrapper = $(".product-images");

        image_element.click(function (e) {
            e.preventDefault();
            var current_btn = $(".property-value-option.active");
            var current_image = $(this).children("img");
            var image_id = $(this).attr("data-img_id");
            $.ajax({
                url: "product/update-image-value",
                type: "POST",
                data: {
                    property_product_id: current_btn.attr("data-id"),
                    attachment_id: image_id,
                },
                dataType: "json",
                success: function (response) {
                    $(".property-value-option.active img").remove();
                    var append_image = current_image.clone();
                    append_image.appendTo(current_btn);
                    current_btn.removeClass("active");
                    images_wrapper.addClass("d-none");
                },
            });
        });

        // Kết thúc gán
    }

    // Xử lý Giá của property
    function propertyPriceHandler() {
        var propertyPrice = $(".property-price");

        propertyPrice.keypress(function (e) {
            if (e.keyCode === 13) {
                e.preventDefault();
                $(this).change();
            }
        });
        propertyPrice.change(function (e) {
            var current_price = $(this).val();
            var current_btn = $(this).parents(".property-value-option");
            $.ajax({
                url: "product/update-property-price",
                type: "POST",
                data: {
                    property_product_id: current_btn.attr("data-id"),
                    property_price: current_price,
                },
                dataType: "json",
                success: function (response) {},
            });
        });
    }

    // Xử lý Kích hoạt của property
    function propertyStatusHandler() {
        var propertyPrice = $(".property-status");

        propertyPrice.change(function (e) {
            var current_status = $(this).is(":checked") ? 1 : 0;
            var current_btn = $(this).parents(".property-value-option");
            $.ajax({
                url: "product/update-property-active",
                type: "POST",
                data: {
                    property_product_id: current_btn.attr("data-id"),
                    active: current_status,
                },
                dataType: "json",
                success: function (response) {},
            });
        });
    }


    $(".mulselect_cat").select2();
    $(".mulselect_property").select2();
    $('.mulselect_property').on('select2:close', function () {
        console.log($('#pid').val());
        var text='';
        $('.property-cat').each(function () {
            var id=$(this).attr('data-id');
            var value='';
            var that=this;
            var dem=0;
            $(that).find('ul li').each(function()
            {
                var attr = $(this).attr('title');
                if (typeof attr !== 'undefined' && attr !== false) {
                    var txt=$(this).attr('title');
                    var val=$("#product-property-"+id+"  option:contains("+txt+")").val();
                    if(dem==0) value+=val;
                    else value+=','+val;
                    dem++;
                }

            });
            text+=id+'-'+value+'/';
        })
        $('#property_list_item').val(text);
    });

    $(".collapse").collapse();
    $('.add_delete_fast').click(function() {
        if (confirm("Bạn muốn thêm sản phẩm và xóa dữ liệu tạm?"))
        {
            $('.add_delete_input').val(1);
            $('#delete_items_frm').submit();
        }
        return false;
    });
    app();


    //Xử lý giá theo list thông số
    $('.property-cat .select2').blur(function () {
        console.log($(this).attr('data-id'));
    })
    $(".submit_redirect_pricec").click(function (e) {
        e.preventDefault();
        var form = $(this).parents(".vn-main").find("form");
        var btn = $(".submit_redirect_pricec");
        var text='';
        $('.property-cat').each(function () {
            var id=$(this).attr('data-id');
            var value='';
            var that=this;
            var dem=0;
            $(that).find('ul li').each(function()
            {
                var attr = $(this).attr('title');
                if (typeof attr !== 'undefined' && attr !== false) {
                    var txt=$(this).attr('title');
                    var val=$("#product-property-"+id+"  option:contains("+txt+")").val();
                    if(dem==0) value+=val;
                    else value+=','+val;
                    dem++;
                }

            });
            text+=id+'-'+value+'/';
        })
        $('#property_list_item').val(text);
        console.log();
        console.log(text);
        // $("#price-modal").modal("show");
        $.ajax({
            type: "GET",
            url: btn.attr("href"), // Chọn action bằng href của button
            // data: form.serialize(),
            data: { property: text, id: $('#pid').val() },
            // dataType: "json",
            success: function (response) {
                // console.log(123123123);
                // console.log(response);
                $("#price-modal .property-price").empty();
                $("#price-modal .property-price").append(response);
                $('#property_price').val($('#arr_check').attr('data-content'));
                $("#price-modal").modal("show");
                changepropertyprice();
            },
            error: function (xhr, ajaxOptions, thrownError) {
                console.log(xhr.status);
                console.log(xhr.responseText);
                console.log(thrownError);
            }
        });
        return false;
    })
});
function changepropertyprice(ele) {
    var product=$(ele).attr('data-num');
    var value=$(ele).attr('data-id');
    var src=$(ele).attr('data-content');
    var price=$(ele).val();
    console.log(product);
    console.log(value);
    console.log(price);
    $.ajax({
        type: "GET",
        url: src, // Chọn action bằng href của button
        // data: form.serialize(),
        data: { product: product, value: value,price: price },
        // dataType: "json",
        success: function (response) {
            // console.log(123123123);
            console.log(response);
        },
        error: function (xhr, ajaxOptions, thrownError) {
            console.log(xhr.status);
            console.log(xhr.responseText);
            console.log(thrownError);
        }
    });
}

var app = function () {
  /*===================================================
   * Đếm số ký tự của mỗi input hoặc textarea
   * Các input muốn đếm phải có thuộc tính show-maxlength có giá trị là true
   */
    let maxLengthCounter = function () {
      /*
       * Bắt sự kiện gõ phím rồi đếm số ký tự thay đổi
       * Cập nhật số ký tự đã dùng
       */
        function changeValue(e) {
            var _obj = $(e.target);
            _obj.parent().find(".maxlength_counter span").text(_obj.val().length);
        }

        $("*[show-maxlength]").each((index, item) => {
            let that = $(item),
            max_length = that.attr("maxlength");
        that.parent().css("position", "relative");
        that.after(
            '<div class="maxlength_counter">Số ký tự đã dùng <span>' +
            that.val().length +
            "</span>/" +
            max_length +
            "</div>"
        );
        that.on("keyup", changeValue);
    });
    };

  /*===================================================
   * Hiển thị hình ảnh vừa chọn trong các mục hình ảnh đại diện
   * Xóa tạm hình ảnh đại diện, khi ấn nút lưu mới xóa hẳn
   */
    let previewImg = function () {
        let _box_prv = $(".temp_img");

        function clearImg(e) {
            e.preventDefault();
            let that = $(e.target);
            that
                .parents(".temp_img")
                .find('input.form-control[type="hidden"]')
                .val("");
            that
                .parents(".temp_img")
                .find("img")
                .attr("src", _box_prv.find("img").data("noimage"));
        }

      /*
       * Hiển thị hình ảnh vừa lựa chọn
       */
        _box_prv.find('input[type="file"]').on("change", function (e) {
            let that = $(this);
            that
                .parents(".temp_img")
                .find("img")
                .attr("src", URL.createObjectURL(this.files[0]));
        });

      /*
       * Clear hình ảnh đã chọn
       */
        _box_prv.find("a").click(clearImg);
    };

  /*===================================================
   * Thêm giá trị cho thông số trong Form thêm mới hoặc cập nhật thông số
   */
    let addProperty = function () {
        let state = [], // Danh sách các giá trị thuộc tính
            update_index = null, // index của phần tử đang được cập nhật
            container = $("#container_vprop"),
            list_prop = $("#list_vprop"),
            form_prop = $("#form_vprop"),
            input_prop = form_prop.find('input[type="text"]'),
            input_json = container.find('input[type="hidden"]'),
            btn_prop = form_prop.find("button.create_btn"),
            btn_update = form_prop.find("button.update_btn");

        data_json = input_json.val();
        if (data_json) {
            state = JSON.parse(data_json);
            listValue();
        }

      /*
       * This function is executed when button is clickd
       * - Add a value is formated by JSON to State property array
       * - Reset input
       */
        function addValue(e, update = false) {
            e.preventDefault();
            let str = input_prop.val();
            while (str.indexOf("  ") >= 0) {
                str = str.replace("  ", "");
            }

            if (str && str != " ") {
                if (!update) {
                    state.push({
                        id: "",
                        name: input_prop.val(),
                        ord: state.length,
                    });
                } else {
                    state[update_index].name = input_prop.val();
                    update_index = null;
                    checkUpdate();
                }
                //console.log(state);
            }

            input_prop.val("");
            listValue();
        }

        function loadValue(e) {
            let that = $(e.target),
                index_li = that.parents("li").data("index");
            input_prop.val(state[index_li].name);
            update_index = index_li;
            checkUpdate();
        }

        function checkUpdate() {
            if (update_index != null) {
                btn_update.show();
                btn_prop.hide();
            } else {
                btn_update.hide();
                btn_prop.show();
            }
        }

        function removeValue(e) {
            e.preventDefault();
            let that = $(e.target),
                index_li = that.parents("li").data("index");

            state = state.filter(function (item, index) {
                return index != index_li;
            });

            //console.log(state);
            listValue();
        }

        function sortValue() {
            list_prop.find("li").each(function (index, item) {
                state[parseInt($(this).data("index"))].ord = index;
            });
            input_json.val(JSON.stringify(state));
        }


        function listValue() {
            // if (state.length > 0) {
            let ul_str = state.map(function (item, index) {
                return (
                    '<li data-index="' +
                    index +
                    '"><div class="row no-gutters"><div class="col-11"><p><span>' +
                    item.name +
                    '</span></p></div><div class="col-1"><a href="#">×</a></div></div></li>'
                );
            });

            list_prop.html(ul_str);
            input_json.val(JSON.stringify(state));
            // }
        }

      /*---------------Kéo thả menu-----------------*/
        list_prop.sortable({
            group: "nested",
            onDrop: function ($item, container, _super) {
                sortValue();
                //console.log(state);
                _super($item, container);
            },
        });

        //console.log(state);
        btn_prop.on("click", addValue);
        btn_update.on("click", function (e) {
            addValue(e, true);
        });
        list_prop.on("click", "a", removeValue);
        list_prop.on("click", "span", loadValue);
    };

  /*===================================================
   * Show or Hide mobile menu
   */
    function toggleMenu() {
        let body_ele = $("body"),
            btn_menu = body_ele.find(".show_menu"),
            sidebar = body_ele.find(".vn-sidebar");

        btn_menu.click(function (e) {
            e.preventDefault();
            sidebar.toggleClass("active");
            btn_menu.toggleClass("active");
        });

        sidebar.click(function (e) {
            var that = $(e.target);
            if (
                !that.hasClass("box-sidebar") &&
                !that.parents(".box-sidebar").length > 0
            ) {
                sidebar.toggleClass("active");
                btn_menu.removeClass("active");
            }
        });

        sidebar.find(".vn-menu a.has_sub").click(function (e) {
            var that = $(e.target);
            e.preventDefault();
            sidebar.toggleClass("translate-x");
            that.parents(".vn-menu").find("ul>li").removeClass("active");
            that.parent("li").addClass("active");
        });

        sidebar.find(".back span").click(function (e) {
            e.preventDefault();
            sidebar.toggleClass("translate-x");
        });
    }

  /*===================================================
   * Xử lý thêm thông số cho sản phẩm ở Form thêm mới và cập nhật
   */
    let manageOffice = {
        _container: $("#office_wrapper"),
        _modal: $("#officeForm"),
        _newOfficeBtn: $("#new_office"),
        _listOffice: $("#list_office"),
        status: "new",
        headOffice: {},
        officeJson: [],
        init: function () {
            var box = this;

            this._modal.on("hidden.bs.modal", this.reset.bind(this));

          /*
           * Khởi tạo giá trị nếu đã có chi nhánh tồn tại
           */
            let init_head = this._container
                .find('.item[data-key="head"]')
                .find('input[type="hidden"]')
                .val();
            if (init_head) {
                this.headOffice = JSON.parse(init_head);
            }

          /*
           * Khởi tạo giá trị nếu đã có chi nhánh tồn tại
           */
            let init_data = this._listOffice.find('input[type="hidden"]').val();
            if (init_data) {
                this.officeJson = JSON.parse(init_data);
                this.listOffice();
            }

          /*
           * click vào nút chỉnh sửa trên mỗi office
           */
            this._container.on(
                "click",
                'button[name="edit"]',
                function (e) {
                    this.loadOffice(e);
                    this.showModal();
                }.bind(this)
            );

          /*
           * click vào xóa văn phòng & chi nhánh
           */
            this._container.on(
                "click",
                'button[name="delete"]',
                this.delete.bind(this)
            );

          /*
           * click vào nút thêm mới chi nhánh
           */
            this._newOfficeBtn.click(
                function (e) {
                    e.preventDefault();
                    this.showModal();
                }.bind(this)
            );

          /*
           * Click vào nút Lưu Lại trên modal
           */
            this._modal.on(
                "click",
                'button[name="save"]',
                function (e) {
                    let obj = this.getOffice();
                    if (this.status == "new") {
                        this.officeJson.push(obj);
                    }

                    if (Number.isInteger(parseInt(this.status))) {
                        this.officeJson[parseInt(this.status)] = obj;
                    }

                    if (this.status == "head") {
                        this.headOffice = obj;
                    }

                    this.listOffice();
                    this.save();
                    this.reset();
                }.bind(this)
            );

            $("#list_office").sortable({
                handle: "h3",
                containerSelector: "#list_office",
                itemSelector: ".item",
                placeholder: '<div class="col-md-6 item placeholder"><div></div></div>',
                pullPlaceholder: true,
                animation: 150,
                multiDrag: true, // Enable multi-drag
                selectedClass: "selected", // The class applied to the selected items
                forcePlaceholderSize: true,
                onDrop: function ($item, container, _super) {
                    box.sort();
                    _super($item, container);
                },
            });
        },
        showModal: function (obj = {}) {
            this._modal.modal("show");
        },
        getOffice: function () {
            let obj = {};
            let inputs = this._modal.find('input[type="text"]');
            inputs.each(function (index, ele) {
                var that = $(ele);
                obj[that.attr("name")] = that.val();
            });
            return obj;
        },
        reset: function () {
            this._modal.find('input[type="text"]').val("");
            this.status = "new";
            this._modal.modal("hide");
        },
        listOffice: function () {
            this._listOffice.html("");
            this.officeJson.forEach(function (ele, key) {
                this._listOffice.append(
                    '<div class="col-md-6 item" data-key="' +
                    key +
                    '"><div class="white_bg"><div class="container-fluid"><h3>' +
                    ele.name +
                    '</h3><div class="wrapper_i"><p>Địa chỉ: ' +
                    ele.address +
                    "</p><p>Điện thoại: " +
                    ele.phone +
                    "</p><p>Hotline: " +
                    ele.hotline +
                    "</p><p>Email: " +
                    ele.email +
                    "</p><p>Vị trí: " +
                    (ele.map ? ele.map : "") +
                    '</p></div><hr><div class="row"><div class="col-5"><button type="button" name="delete" class="btn btn-light rounded-sm">×</button></div><div class="col-7 text-right"><button type="button" name="edit" class="btn btn-secondary rounded-sm"><i class="far fa-edit"></i> Chỉnh sửa</button></div></div></div></div></div>'
                );
            }, this);
        },
        loadOffice: function (e) {
            let item = $(e.target).parents(".item"),
                key = item.data("key"),
                office = this.officeJson[parseInt(key)];

            //console.log(key);
            if (office) {
                this.status = parseInt(key);
                this._modal.find('input[type="text"]').each(function (index, ele) {
                    var that = $(ele);
                    that.val(office[that.attr("name")]);
                });
            } else {
                this.status = "head";
                this._modal.find('input[type="text"]').each(
                    function (index, ele) {
                        var that = $(ele);
                        that.val(this.headOffice[that.attr("name")]);
                    }.bind(this)
                );
            }
        },
        sort: function () {
            let tmp = this.officeJson;
            this.officeJson = [];
            this._listOffice.find(".item").each(
                function (index, ele) {
                    this.officeJson.push(tmp[parseInt($(ele).data("key"))]);
                }.bind(this)
            );
            this.save();
        },
        delete: function (e) {
            if (confirm("Bạn chắc chắn muốn xóa mục này ?")) {
                let that = $(e.target),
                    key = parseInt(that.parents(".item").data("key")),
                    tmp = this.officeJson;
                this.officeJson = tmp.filter(function (item, index) {
                    return key != index;
                });
                this.listOffice();
                this.save();
            }
        },
        save: function () {
            let obj = this.officeJson;

            if (this.status == "head") {
                obj = {
                    status: "head",
                    headOffice: this.headOffice,
                };
            }

            // console.log(this.status);
            // console.log(obj);

            $.ajax({
                url: window.location.href,
                type: "POST",
                data: JSON.stringify(obj),
                dataType: "json",
                success: function (data) {
                    //console.log(data);
                    if (!data.status) alert(data.error);
                },
            });
        },
    };

    let relatedBox = {
        _container: $("#relatedNews"), // Thùng chứa bọc toàn bộ plugin
        _selectedInput: undefined, // Tham chiếu đến phần tử input[type="hidden"] lưu chuỗi news_ids
        _link: "news/news", // Liên kết lấy toàn bộ tin tức có trong csdl
        _allWrapper: undefined, // Tham chiếu đến phần tử ul chứa tất cả các tin tức
        _selectedWrapper: undefined, // Tham chiếu đến phần tử ul chứa tất cả các tin tức đã được chọn
        _data: [], // Lưu dữ liệu tin tức sau khi được load
        _selectedData: [], // Mảng các ids được chọn làm tin liên quan
        init: function (setting) {
            // this._container = $(setting.container);
            // this._link = setting.link;

            if (!this._container.length) return false;

          /*
           * Khởi tạo giá trị tham chiếu của _selectedInput
           * Kiểm tra xem có dữ liệu thì khởi tạo dữ liệu cho _selectedData
           */
            this._selectedInput = this._container.find(".news_ids_placeholder");
            if (this._selectedInput.val())
                this._selectedData = this._selectedInput
                    .val()
                    .split(",")
                    .map(function (item) {
                        return parseInt(item);
                    });

          /* Khởi tạo tham chiếu cho _allWrapper */
            this._allWrapper = this._container.find(".all_rbox");

          /* Khởi tạo tham chiếu cho _selectedWrapper */
            this._selectedWrapper = this._container.find(".selected_rbox");

            $.ajax({
                url: this._link,
                context: this,
                type: "GET",
                dataType: "json",
                success: function (data) {
                    if (data.length) {
                      /*
                       * Load dữ liệu cho _data
                       * Append dữ liệu đó vào _allWrapper
                       * Append dữ liệu đã được chọn vào _selectedWrapper
                       */
                        this._data = data;
                        this.appendData();
                        this.appendSelected();
                    }
                },
            });

          /*
           * Gán sự kiến thêm mới 1 tin liên quan khi 1 liên kết click vào
           */
            this._container.on("click", "ul.all_rbox a", this.add.bind(this));
          /*
           * Gán sự kiến remove cho 1 liên kết khi nó được click vào
           */
            this._container.on("click", "ul.selected_rbox a", this.remove.bind(this));
          /*
           * Gán sự kiện tìm kiếm tin khi input hoặc select thay đổi dữ liệu
           */
            this._container
                .find('.search_rbox input[type="text"]')
                .keyup(_.debounce(this.search.bind(this), 500));
            this._container
                .find(".search_rbox select")
                .change(this.search.bind(this));
        },
        appendToUl: function (tmp) {
            this._allWrapper.html("");
            if (tmp.length) {
                tmp.forEach(function (item, index) {
                    this._allWrapper.append(
                        '<li><a href="' +
                        item.id +
                        '"><img src="' +
                        item.path +
                        '" alt="' +
                        item.title +
                        '" />' +
                        item.title +
                        "</a></li>"
                    );
                }, this);
            }
        },
        appendData: function () {
            let tmp = this._data.filter(function (item) {
                return this._selectedData.indexOf(item.id) == -1;
            }, this);
            this.appendToUl(tmp);
        },
        appendSelected: function () {
            console.log(this._data);
            let tmp = this._data.filter(function (item) {
                return this._selectedData.indexOf(item.id) > -1;
            }, this);
            this._selectedWrapper.html("");
            if (tmp.length) {
                tmp.forEach(function (item, index) {
                    this._selectedWrapper.append(
                        '<li><a href="' +
                        item.id +
                        '"><img src="' +
                        item.path +
                        '" alt="' +
                        item.title +
                        '" />' +
                        item.title +
                        "<span>-</span></a></li>"
                    );
                }, this);
            }
        },
        add: function (e) {
            e.preventDefault();
            let that = $(e.target);
            this._selectedData.push(parseInt(that.attr("href")));
            this.setValueToHiddenInput();
        },
        remove: function (e) {
            e.preventDefault();
            let that = $(e.target),
                data_id = parseInt(that.parent("a").attr("href"));
            this._selectedData.splice(this._selectedData.indexOf(data_id), 1);
            this.setValueToHiddenInput();
        },
        setValueToHiddenInput: function () {
            this._selectedInput.val(this._selectedData.join(","));
            this.appendSelected();
            this.appendData();
        },
        search: function () {
            let title = this._container
                    .find('.search_rbox input[name="title"]')
                    .val()
                    .toLowerCase(),
                cat_id = this._container
                    .find('.search_rbox select[name="catnews_id"]')
                    .val(),
                tmp = [];
            if (title || cat_id) {
                tmp = this._data.filter(function (item) {
                    if (title && !cat_id)
                        return (
                            item.title.toLowerCase().search(title) > -1 &&
                            this._selectedData.indexOf(item.id) == -1
                        );

                    if (!title && cat_id)
                        return (
                            item.cat_id === parseInt(cat_id) &&
                            this._selectedData.indexOf(item.id) == -1
                        );

                    if (title && cat_id)
                        return (
                            item.title.toLowerCase().search(title) > -1 &&
                            item.cat_id === parseInt(cat_id) &&
                            this._selectedData.indexOf(item.id) == -1
                        );
                }, this);
            } else {
                tmp = this._data.filter(function (item) {
                    return this._selectedData.indexOf(item.id) == -1;
                }, this);
            }
            this.appendToUl(tmp);
        },
    };

    return (function () {
        maxLengthCounter();
        previewImg();
        addProperty();
        toggleMenu();
        manageOffice.init();
        relatedBox.init();
    })();
};

/*
 * Cập nhật dữ liệu khi người dùng thay đổi các lựa chọn ở girdview
 */
function runAjax($obj) {
    if (!$obj.url || !$obj.id || $obj.val || $obj.attr) {
        $.ajax({
            url: $obj.url,
            type: "POST",
            data: {
                id: $obj.id,
                val: $obj.val,
                attr: $obj.attr,
            },
            dataType: "json",
            success: function (data) {
                if (!data.status) alert(data.message);
            },
        });
    } else {
        alert("Dữ liệu đầu vào không đầy đủ!");
    }
}
